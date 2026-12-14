$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$stage = Join-Path $env:TEMP "twogether-stage"
$target = Join-Path $stage "twogether"
$zip = Join-Path $root "TWOGETHER.zip"

if (Test-Path $stage) { Remove-Item $stage -Recurse -Force }
New-Item -ItemType Directory -Path $target | Out-Null

$excludeDirs = @("node_modules", ".git", "dist", "shots", ".vite", "coverage")
$excludeFiles = @("TWOGETHER.zip", ".env", ".env.local")

Get-ChildItem $root -Force | Where-Object {
  ($excludeDirs -notcontains $_.Name) -and ($excludeFiles -notcontains $_.Name) -and
  ($_.Name -notlike "*.log")
} | ForEach-Object {
  Copy-Item $_.FullName -Destination $target -Recurse -Force
}

Get-ChildItem $target -Directory -Recurse -Force | Where-Object {
  $excludeDirs -contains $_.Name
} | ForEach-Object { Remove-Item $_.FullName -Recurse -Force }

Get-ChildItem $target -File -Recurse -Force | Where-Object {
  ($excludeFiles -contains $_.Name) -or ($_.Name -like "*.log")
} | ForEach-Object { Remove-Item $_.FullName -Force }

if (Test-Path $zip) { Remove-Item $zip -Force }
Compress-Archive -Path $target -DestinationPath $zip -CompressionLevel Optimal
Write-Output ("zip: {0} ({1:N0} bytes)" -f $zip, (Get-Item $zip).Length)
Write-Output ("files: {0}" -f (Get-ChildItem $target -File -Recurse).Count)
