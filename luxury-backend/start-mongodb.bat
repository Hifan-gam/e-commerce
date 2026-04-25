@echo off
echo ========================================
echo Starting MongoDB Service
echo ========================================
echo.

net start MongoDB

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ========================================
    echo MongoDB started successfully!
    echo ========================================
    echo.
    echo You can now run:
    echo   npm run seed
    echo   npm run dev
    echo.
) else (
    echo.
    echo ========================================
    echo Failed to start MongoDB
    echo ========================================
    echo.
    echo Please try:
    echo 1. Run this file as Administrator
    echo 2. Or install MongoDB from:
    echo    https://www.mongodb.com/try/download/community
    echo.
)

pause
