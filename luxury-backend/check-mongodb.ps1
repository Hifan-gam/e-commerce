# MongoDB Status Checker for Windows
# Run with: powershell -ExecutionPolicy Bypass -File check-mongodb.ps1

Write-Host "==================================" -ForegroundColor Cyan
Write-Host "MongoDB Status Checker" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan
Write-Host ""

# Check if MongoDB service exists
Write-Host "Checking MongoDB service..." -ForegroundColor Yellow
$mongoService = Get-Service -Name "MongoDB" -ErrorAction SilentlyContinue

if ($mongoService) {
    Write-Host "✓ MongoDB service found" -ForegroundColor Green
    Write-Host "  Status: $($mongoService.Status)" -ForegroundColor $(if ($mongoService.Status -eq "Running") { "Green" } else { "Red" })
    
    if ($mongoService.Status -ne "Running") {
        Write-Host ""
        Write-Host "MongoDB is not running!" -ForegroundColor Red
        Write-Host "To start MongoDB, run (as Administrator):" -ForegroundColor Yellow
        Write-Host "  net start MongoDB" -ForegroundColor White
    }
} else {
    Write-Host "✗ MongoDB service not found" -ForegroundColor Red
    Write-Host ""
    Write-Host "MongoDB is not installed or not configured as a service." -ForegroundColor Yellow
    Write-Host "Please install MongoDB from: https://www.mongodb.com/try/download/community" -ForegroundColor Yellow
}

Write-Host ""

# Check if mongod command is available
Write-Host "Checking MongoDB installation..." -ForegroundColor Yellow
$mongodPath = Get-Command mongod -ErrorAction SilentlyContinue

if ($mongodPath) {
    Write-Host "✓ mongod command found" -ForegroundColor Green
    Write-Host "  Path: $($mongodPath.Source)" -ForegroundColor Gray
    
    # Get MongoDB version
    try {
        $version = & mongod --version 2>&1 | Select-String "db version" | Select-Object -First 1
        Write-Host "  Version: $version" -ForegroundColor Gray
    } catch {
        Write-Host "  Could not determine version" -ForegroundColor Gray
    }
} else {
    Write-Host "✗ mongod command not found" -ForegroundColor Red
    Write-Host "  MongoDB may not be installed or not in PATH" -ForegroundColor Yellow
}

Write-Host ""

# Check if mongosh is available
Write-Host "Checking MongoDB Shell..." -ForegroundColor Yellow
$mongoshPath = Get-Command mongosh -ErrorAction SilentlyContinue

if ($mongoshPath) {
    Write-Host "✓ mongosh command found" -ForegroundColor Green
} else {
    Write-Host "✗ mongosh command not found" -ForegroundColor Red
}

Write-Host ""

# Check if port 27017 is in use
Write-Host "Checking port 27017..." -ForegroundColor Yellow
$port = Get-NetTCPConnection -LocalPort 27017 -ErrorAction SilentlyContinue

if ($port) {
    Write-Host "✓ Port 27017 is in use (MongoDB is likely running)" -ForegroundColor Green
    Write-Host "  Process ID: $($port.OwningProcess)" -ForegroundColor Gray
} else {
    Write-Host "✗ Port 27017 is not in use (MongoDB is not running)" -ForegroundColor Red
}

Write-Host ""

# Try to connect to MongoDB
Write-Host "Testing MongoDB connection..." -ForegroundColor Yellow
if ($mongoshPath) {
    try {
        $testConnection = & mongosh --eval "db.version()" --quiet 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✓ Successfully connected to MongoDB" -ForegroundColor Green
            Write-Host "  MongoDB Version: $testConnection" -ForegroundColor Gray
        } else {
            Write-Host "✗ Could not connect to MongoDB" -ForegroundColor Red
        }
    } catch {
        Write-Host "✗ Could not connect to MongoDB" -ForegroundColor Red
    }
} else {
    Write-Host "⊘ Skipped (mongosh not available)" -ForegroundColor Gray
}

Write-Host ""
Write-Host "==================================" -ForegroundColor Cyan
Write-Host "Summary" -ForegroundColor Cyan
Write-Host "==================================" -ForegroundColor Cyan

if ($mongoService -and $mongoService.Status -eq "Running" -and $port) {
    Write-Host "✓ MongoDB is installed and running!" -ForegroundColor Green
    Write-Host ""
    Write-Host "You can now run:" -ForegroundColor Yellow
    Write-Host "  npm run seed" -ForegroundColor White
    Write-Host "  npm run dev" -ForegroundColor White
} elseif ($mongoService -and $mongoService.Status -ne "Running") {
    Write-Host "⚠ MongoDB is installed but not running" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "To start MongoDB, run (as Administrator):" -ForegroundColor Yellow
    Write-Host "  net start MongoDB" -ForegroundColor White
} else {
    Write-Host "✗ MongoDB is not installed" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install MongoDB:" -ForegroundColor Yellow
    Write-Host "1. Download from: https://www.mongodb.com/try/download/community" -ForegroundColor White
    Write-Host "2. Run the installer" -ForegroundColor White
    Write-Host "3. Choose 'Complete' installation" -ForegroundColor White
    Write-Host "4. Check 'Install MongoDB as a Service'" -ForegroundColor White
    Write-Host ""
    Write-Host "Or use MongoDB Atlas (cloud):" -ForegroundColor Yellow
    Write-Host "1. Sign up at: https://www.mongodb.com/cloud/atlas" -ForegroundColor White
    Write-Host "2. Create a free cluster" -ForegroundColor White
    Write-Host "3. Update MONGODB_URI in .env" -ForegroundColor White
}

Write-Host ""
