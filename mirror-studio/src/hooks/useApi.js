/**
 * useApi — Central hook for all Mirror-Studio backend API calls.
 * Points to the Express bridge server so no AWS keys leak to the browser.
 */

const API_BASE = '/api';

async function request(path, options = {}) {
  const startTime = performance.now();
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    const data = await res.json();
    const clientLatency = Math.round(performance.now() - startTime);
    return { ...data, clientLatency };
  } catch (err) {
    const clientLatency = Math.round(performance.now() - startTime);
    return { success: false, error: err.message, clientLatency };
  }
}

export const api = {
  /** Health check */
  health: () => request('/health'),

  /** Sync code to S3 (auto-save / debounced) */
  sync: (filename, content) =>
    request('/sync', {
      method: 'POST',
      body: JSON.stringify({ filename, content }),
    }),

  /** Run code: morph hardware + invoke Lambda */
  run: (code, burst) =>
    request('/run', {
      method: 'POST',
      body: JSON.stringify({ code, burst }),
    }),

  /** Get all S3 versions for time-travel */
  getVersions: () => request('/versions'),

  /** Restore a specific S3 version */
  restore: (versionId) =>
    request('/restore', {
      method: 'POST',
      body: JSON.stringify({ versionId }),
    }),

  /** Join a shadow session */
  shadowJoin: (bucket, region) =>
    request('/shadow/join', {
      method: 'POST',
      body: JSON.stringify({ bucket, region }),
    }),

  /** Toggle hardware morph only */
  morph: (burst) =>
    request('/morph', {
      method: 'POST',
      body: JSON.stringify({ burst }),
    }),
};
