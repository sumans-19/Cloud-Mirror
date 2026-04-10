$BUCKET = "cloud-mirror-storage-suman"
$FILE = "app.js"

Write-Host "Searching Cloud Timeline..."

# 1. Get the list of previous versions from S3
$json = aws s3api list-object-versions --bucket $BUCKET --prefix $FILE --query "Versions[0:2]" --output json
$versions = $json | ConvertFrom-Json

# 2. Check if we have a version to go back to
if ($versions.Count -lt 2) {
    Write-Host "Error: No previous versions found."
    exit
}

# 3. Pull the second-most-recent version (the 'Undo' target)
$prevId = $versions[1].VersionId
Write-Host "Restoring version from: $($versions[1].LastModified)"

aws s3api get-object --bucket $BUCKET --key $FILE --version-id $prevId $FILE

Write-Host "SUCCESS: Time-Travel Complete. app.js reverted."