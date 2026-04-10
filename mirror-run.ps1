$FUNC = "Mirror-Engine-Core"
$REG = "eu-north-1"
$CODE_FILE = "app.js"

$content = Get-Content $CODE_FILE -Raw
if ($content.Contains("// @burst")) {
    Write-Host "[BURST] Upgrading Hardware..." -ForegroundColor Cyan
    aws lambda update-function-configuration --function-name $FUNC --memory-size 3008 --region $REG | Out-Null
} else {
    aws lambda update-function-configuration --function-name $FUNC --memory-size 128 --region $REG | Out-Null
}

aws lambda invoke --function-name $FUNC --region $REG --payload '{\"command\":\"execute\"}' --cli-binary-format raw-in-base64-out response.json | Out-Null

if (Test-Path response.json) {
    $data = Get-Content response.json -Raw | ConvertFrom-Json
    $res = $data.body
    Write-Host "----------------------------"
    Write-Host "OUTPUT: $($res.result)" -ForegroundColor Green
    Write-Host "CLOUD RAM: $($res.cloud_specs.memory_limit)" -ForegroundColor Yellow
    Write-Host "----------------------------"
}