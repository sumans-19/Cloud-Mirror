/**
 * Mirror-Studio Backend Bridge
 * Express server that proxies AWS SDK calls so the frontend never touches secret keys.
 * Mirrors the logic from mirror-run.ps1, mirror-sync.ps1, mirror-undo.ps1, and mirror-invite.ps1.
 */

import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import {
  LambdaClient,
  InvokeCommand,
  UpdateFunctionConfigurationCommand,
} from '@aws-sdk/client-lambda';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  ListObjectVersionsCommand,
} from '@aws-sdk/client-s3';

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));

const PORT = process.env.PORT || 3001;
const REGION = process.env.AWS_REGION || 'eu-north-1';
const BUCKET = process.env.S3_BUCKET || 'cloud-mirror-storage-suman';
const FUNC = process.env.LAMBDA_FUNCTION || 'Mirror-Engine-Core';

const lambdaClient = new LambdaClient({ region: REGION });
const s3Client = new S3Client({ region: REGION });

// ────────────────────────────────────
// Health Check
// ────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', region: REGION, bucket: BUCKET, lambda: FUNC });
});

// ────────────────────────────────────
// 1. SYNC — Upload file to S3 (mirrors mirror-sync.ps1 s3 cp)
// ────────────────────────────────────
app.post('/api/sync', async (req, res) => {
  const startTime = Date.now();
  try {
    const { filename, content } = req.body;
    const key = filename || 'app.js';

    await s3Client.send(
      new PutObjectCommand({
        Bucket: BUCKET,
        Key: key,
        Body: content,
        ContentType: 'application/javascript',
      })
    );

    const latency = Date.now() - startTime;
    res.json({ success: true, message: `Synced ${key} to S3`, latency });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ────────────────────────────────────
// 2. RUN — Morph hardware + Invoke Lambda (mirrors mirror-run.ps1)
// ────────────────────────────────────
app.post('/api/run', async (req, res) => {
  const startTime = Date.now();
  try {
    const { code, burst } = req.body;

    // Hardware Morphology — exactly like the PS1 script
    const memorySize = burst ? 3008 : 128;
    await lambdaClient.send(
      new UpdateFunctionConfigurationCommand({
        FunctionName: FUNC,
        MemorySize: memorySize,
      })
    );

    // Step 2: Sync latest code to S3 (mirrors ps1 logic)
    if (code) {
      await s3Client.send(
        new PutObjectCommand({
          Bucket: BUCKET,
          Key: 'app.js',
          Body: code,
          ContentType: 'application/javascript',
        })
      );
    }

    // Step 3: Propagation Delay — Ensure S3 consistency across AWS region
    // The Lambda needs time to recognize the new object version.
    await new Promise((r) => setTimeout(r, 1200));

    // Step 4: Invoke Lambda
    const invokeResult = await lambdaClient.send(
      new InvokeCommand({
        FunctionName: FUNC,
        Payload: JSON.stringify({ command: 'execute' }),
      })
    );

    const payload = JSON.parse(new TextDecoder().decode(invokeResult.Payload));
    const latency = Date.now() - startTime;

    res.json({
      success: true,
      data: payload,
      latency,
      memorySize: `${memorySize}MB`,
      mode: burst ? 'BURST' : 'STANDARD',
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ────────────────────────────────────
// 3. TIME-TRAVEL — List versions & restore (mirrors mirror-undo.ps1)
// ────────────────────────────────────
app.get('/api/versions', async (req, res) => {
  try {
    const result = await s3Client.send(
      new ListObjectVersionsCommand({
        Bucket: BUCKET,
        Prefix: 'app.js',
      })
    );

    const versions = (result.Versions || []).map((v) => ({
      versionId: v.VersionId,
      lastModified: v.LastModified,
      size: v.Size,
      isLatest: v.IsLatest,
    }));

    res.json({ success: true, versions });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/restore', async (req, res) => {
  const startTime = Date.now();
  try {
    const { versionId } = req.body;

    const result = await s3Client.send(
      new GetObjectCommand({
        Bucket: BUCKET,
        Key: 'app.js',
        VersionId: versionId,
      })
    );

    const content = await result.Body.transformToString();
    const latency = Date.now() - startTime;
    
    // Extract metadata properties for the UI to display
    const metaPayload = {
      AcceptRanges: result.AcceptRanges,
      LastModified: result.LastModified,
      ContentLength: result.ContentLength,
      ETag: result.ETag,
      VersionId: result.VersionId,
      ContentType: result.ContentType,
      ServerSideEncryption: result.ServerSideEncryption,
      Metadata: result.Metadata
    };

    res.json({ success: true, content, metadata: metaPayload, latency });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ────────────────────────────────────
// 4. SHADOW MODE — Join a teammate's session (mirrors mirror-invite.ps1)
// ────────────────────────────────────
app.post('/api/shadow/join', async (req, res) => {
  const startTime = Date.now();
  try {
    const { bucket, region } = req.body;
    const targetBucket = bucket || BUCKET;
    const targetRegion = region || REGION;

    const targetS3 = new S3Client({ region: targetRegion });

    const result = await targetS3.send(
      new GetObjectCommand({
        Bucket: targetBucket,
        Key: 'app.js',
      })
    );

    const content = await result.Body.transformToString();
    const latency = Date.now() - startTime;

    res.json({
      success: true,
      content,
      bucket: targetBucket,
      region: targetRegion,
      latency,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ────────────────────────────────────
// 5. MORPH — Update Lambda memory only (for the toggle)
// ────────────────────────────────────
app.post('/api/morph', async (req, res) => {
  try {
    const { burst } = req.body;
    const memorySize = burst ? 3008 : 128;

    await lambdaClient.send(
      new UpdateFunctionConfigurationCommand({
        FunctionName: FUNC,
        MemorySize: memorySize,
      })
    );

    res.json({ success: true, memorySize: `${memorySize}MB`, mode: burst ? 'BURST' : 'STANDARD' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`\n⚡ Mirror-Studio Backend Bridge`);
  console.log(`  → Port:     ${PORT}`);
  console.log(`  → Region:   ${REGION}`);
  console.log(`  → Bucket:   ${BUCKET}`);
  console.log(`  → Lambda:   ${FUNC}\n`);
});
