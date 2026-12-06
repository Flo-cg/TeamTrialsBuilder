@echo off
setlocal
cd /d "%~dp0.."

echo Installing the daily GameTora update for 23:10 Central European time...
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "tools\install-daily-update.ps1"

echo.
pause
