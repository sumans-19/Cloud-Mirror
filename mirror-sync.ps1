$BUCKET = "cloud-mirror-storage-suman"
$REG = "eu-north-1"
$FUNC = "Mirror-Engine-Core"

Write-Host "--- CLOUD-MIRROR: AUTO-SYNC & MORPH ACTIVE ---" -ForegroundColor Cyan
$lastWrite = (Get-Item "app.js").LastWriteTime

while ($true) {
    $currentWrite = (Get-Item "app.js").LastWriteTime
    if ($currentWrite -ne $lastWrite) {
        $content = Get-Content "app.js" -Raw
        Write-Host "`n[Change Detected] Analyzing Requirements..." -ForegroundColor Yellow
        
        # Hardware Morphology
        if ($content.Contains("// @burst")) {
            Write-Host "[MORPH] Upgrading to 3GB RAM..." -ForegroundColor Magenta
            aws lambda update-function-configuration --function-name $FUNC --memory-size 3008 --region $REG | Out-Null
        }
        else {
            aws lambda update-function-configuration --function-name $FUNC --memory-size 128 --region $REG | Out-Null
        }

        # Sync and Invoke
        aws s3 cp "app.js" "s3://$BUCKET/app.js" --region $REG | Out-Null
        aws lambda invoke --function-name $FUNC --region $REG --payload '{\"command\":\"execute\"}' --cli-binary-format raw-in-base64-out response.json | Out-Null

        # Display Output
        if (Test-Path response.json) {
            $data = Get-Content response.json -Raw | ConvertFrom-Json
            $res = $data.body
            Write-Host "----------------------------"
            Write-Host "STATUS: $($res.status) [$($res.mode)]" -ForegroundColor Cyan
            Write-Host "OUTPUT: $($res.result)" -ForegroundColor Green
            Write-Host "MEMORY: $($res.cloud_specs.memory_limit)" -ForegroundColor Yellow
            Write-Host "----------------------------"
        }
        $lastWrite = $currentWrite
    }
    Start-Sleep -Milliseconds 500
}