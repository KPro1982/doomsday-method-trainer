# Merge development to master with version bump
# This script merges the development branch into master,
# increments the version by 0.1, and updates the release date.

param(
    [string]$CommitMessage = "Merge development to master"
)

# Get current date in format "Month Day, Year"
$currentDate = Get-Date -Format "MMMM d, yyyy"

# Function to increment version by 0.1
function Increment-Version {
    param([string]$version)
    $parts = $version -split '\.'
    $major = [int]$parts[0]
    $minor = [int]$parts[1]
    $minor++
    return "$major.$minor"
}

# Ensure we're on the development branch first
$currentBranch = git branch --show-current
if ($currentBranch -ne "development") {
    Write-Host "Error: Please run this script from the development branch." -ForegroundColor Red
    Write-Host "Current branch: $currentBranch" -ForegroundColor Yellow
    exit 1
}

# Check for uncommitted changes
$status = git status --porcelain
if ($status) {
    Write-Host "Error: You have uncommitted changes. Please commit or stash them first." -ForegroundColor Red
    exit 1
}

Write-Host "Starting merge process..." -ForegroundColor Cyan

# Switch to master
Write-Host "Switching to master branch..." -ForegroundColor Yellow
git checkout master
if ($LASTEXITCODE -ne 0) { exit 1 }

# Pull latest master
Write-Host "Pulling latest master..." -ForegroundColor Yellow
git pull origin master
if ($LASTEXITCODE -ne 0) { exit 1 }

# Merge development into master
Write-Host "Merging development into master..." -ForegroundColor Yellow
git merge development --no-edit
if ($LASTEXITCODE -ne 0) {
    Write-Host "Merge conflict detected. Please resolve conflicts manually." -ForegroundColor Red
    exit 1
}

# Read current version from package.json
$packageJson = Get-Content "package.json" -Raw | ConvertFrom-Json
$currentVersion = $packageJson.version
Write-Host "Current version: $currentVersion" -ForegroundColor Cyan

# Calculate new version (increment by 0.1)
$versionParts = $currentVersion -split '\.'
$major = [int]$versionParts[0]
$minor = [int]$versionParts[1]
$patch = if ($versionParts.Length -gt 2) { [int]$versionParts[2] } else { 0 }

# Increment minor version
$minor++
$newFullVersion = "$major.$minor.$patch"
$newDisplayVersion = "$major.$minor"

Write-Host "New version: $newFullVersion" -ForegroundColor Green

# Update package.json
$packageJson.version = $newFullVersion
$packageJson | ConvertTo-Json -Depth 10 | Set-Content "package.json" -NoNewline
# Add trailing newlines back
Add-Content "package.json" "`n`n"

Write-Host "Updated package.json to version $newFullVersion" -ForegroundColor Green

# Update index.html version and date
$indexHtml = Get-Content "index.html" -Raw
$indexHtml = $indexHtml -replace '<p class="version">v[\d.]+ • [^<]+</p>', "<p class=`"version`">v$newDisplayVersion • $currentDate</p>"
Set-Content "index.html" -Value $indexHtml -NoNewline

Write-Host "Updated index.html with version v$newDisplayVersion and date $currentDate" -ForegroundColor Green

# Stage and commit the version changes
git add package.json index.html
git commit -m "Bump version to $newFullVersion ($currentDate)"
if ($LASTEXITCODE -ne 0) { exit 1 }

Write-Host "`nMerge complete!" -ForegroundColor Green
Write-Host "Version updated: $currentVersion -> $newFullVersion" -ForegroundColor Cyan
Write-Host "Date updated: $currentDate" -ForegroundColor Cyan
Write-Host "`nTo push changes, run: git push origin master" -ForegroundColor Yellow
Write-Host "To switch back to development: git checkout development" -ForegroundColor Yellow

