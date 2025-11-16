# PowerShell script to upload project to GitHub
# Run this script after creating a GitHub repository

Write-Host "🚀 GitHub Upload Script" -ForegroundColor Cyan
Write-Host ""

# Check if git is installed
try {
    $gitVersion = git --version
    Write-Host "✅ Git found: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Git is not installed. Please install Git first." -ForegroundColor Red
    Write-Host "Download from: https://git-scm.com/downloads" -ForegroundColor Yellow
    exit 1
}

# Check if already a git repository
if (Test-Path .git) {
    Write-Host "⚠️  Git repository already initialized" -ForegroundColor Yellow
    $continue = Read-Host "Continue anyway? (y/n)"
    if ($continue -ne 'y') {
        exit 0
    }
} else {
    Write-Host "📦 Initializing Git repository..." -ForegroundColor Cyan
    git init
}

# Add all files
Write-Host "📝 Adding files to Git..." -ForegroundColor Cyan
git add .

# Check status
Write-Host ""
Write-Host "📊 Files to be committed:" -ForegroundColor Cyan
git status --short

Write-Host ""
$commitMessage = Read-Host "Enter commit message (or press Enter for default)"
if ([string]::IsNullOrWhiteSpace($commitMessage)) {
    $commitMessage = "Initial commit: Simplify Event Management System - Web Application"
}

# Create commit
Write-Host "💾 Creating commit..." -ForegroundColor Cyan
git commit -m $commitMessage

# Get GitHub repository URL
Write-Host ""
Write-Host "🔗 GitHub Repository Setup" -ForegroundColor Cyan
Write-Host "1. Go to https://github.com and create a new repository"
Write-Host "2. Copy the repository URL (e.g., https://github.com/username/repo-name.git)"
Write-Host ""
$repoUrl = Read-Host "Enter your GitHub repository URL"

if ([string]::IsNullOrWhiteSpace($repoUrl)) {
    Write-Host "❌ Repository URL is required!" -ForegroundColor Red
    exit 1
}

# Add remote
Write-Host "🔗 Adding remote repository..." -ForegroundColor Cyan
git remote remove origin 2>$null
git remote add origin $repoUrl

# Set branch to main
Write-Host "🌿 Setting branch to main..." -ForegroundColor Cyan
git branch -M main

# Push to GitHub
Write-Host ""
Write-Host "⬆️  Pushing to GitHub..." -ForegroundColor Cyan
Write-Host "⚠️  You will be prompted for GitHub credentials" -ForegroundColor Yellow
Write-Host "💡 Use your GitHub username and Personal Access Token (not password)" -ForegroundColor Yellow
Write-Host ""

git push -u origin main

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ Successfully uploaded to GitHub!" -ForegroundColor Green
    Write-Host "🔗 Your repository: $repoUrl" -ForegroundColor Cyan
} else {
    Write-Host ""
    Write-Host "❌ Push failed. Check your credentials and try again." -ForegroundColor Red
    Write-Host "💡 Tip: Use Personal Access Token instead of password" -ForegroundColor Yellow
}

