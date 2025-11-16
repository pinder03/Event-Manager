# Add MySQL to PATH - Run this script as Administrator
# Right-click PowerShell -> Run as Administrator, then run: .\add-mysql-to-path.ps1

$mysqlPath = "C:\Program Files\MySQL\MySQL Server 8.0\bin"

if (Test-Path $mysqlPath) {
    $currentPath = [Environment]::GetEnvironmentVariable("Path", "Machine")
    
    if ($currentPath -notlike "*$mysqlPath*") {
        [Environment]::SetEnvironmentVariable("Path", "$currentPath;$mysqlPath", "Machine")
        Write-Host "✅ MySQL added to PATH successfully!" -ForegroundColor Green
        Write-Host "Please close and reopen PowerShell for changes to take effect." -ForegroundColor Yellow
    } else {
        Write-Host "✅ MySQL is already in PATH!" -ForegroundColor Green
    }
} else {
    Write-Host "❌ MySQL not found at: $mysqlPath" -ForegroundColor Red
    Write-Host "Please update the path in this script." -ForegroundColor Yellow
}

Write-Host "`nAfter reopening PowerShell, test with: mysql --version" -ForegroundColor Cyan

