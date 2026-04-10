# Cloud-Mirror Shadow Link Generator
$BUCKET = "cloud-mirror-storage-suman"
$FUNC = "Mirror-Engine-Core"
$REG = "eu-north-1"

Write-Host "`n GENERATING SHADOW LINK..." -ForegroundColor Cyan
Write-Host "------------------------------------"
Write-Host "Share these details with your teammate:" -ForegroundColor White
Write-Host "1. Bucket: $BUCKET" -ForegroundColor Yellow
Write-Host "2. Function: $FUNC" -ForegroundColor Yellow
Write-Host "3. Region: $REG" -ForegroundColor Yellow
Write-Host "------------------------------------"
Write-Host "Once they run 'aws configure' with these, you are both sharing the same Kernel!" -ForegroundColor Gray