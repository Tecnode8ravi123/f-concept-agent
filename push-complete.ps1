# Complete push script - run this in PowerShell (outside Cursor)
Set-Location $PSScriptRoot

# Remove stale lock if exists
Remove-Item ".git\index.lock" -Force -ErrorAction SilentlyContinue

Write-Host "Adding all files..." -ForegroundColor Cyan
git add .

Write-Host "Committing..." -ForegroundColor Cyan
git commit -m "Complete update: websocket API, stages, workflow sidebar"

Write-Host "Pushing to origin main..." -ForegroundColor Cyan
git push origin main

Write-Host "Done." -ForegroundColor Green
