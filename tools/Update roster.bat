@echo off
setlocal
cd /d "%~dp0.."
echo Refreshing Global/JP/KR/TW release data, Chibi 2 artwork and portraits from GameTora...
echo This can take a couple of minutes.
echo.

where node >nul 2>nul
if not %errorlevel%==0 (
  echo Node.js is required to update the roster.
  echo Download it from https://nodejs.org/ and try again.
  pause
  goto :eof
)

node "tools\scrape.mjs"
if errorlevel 1 goto :failed

powershell -NoProfile -ExecutionPolicy Bypass -File "tools\crop-chibis.ps1"
if errorlevel 1 echo Warning: chibi artwork could not be cropped.

echo.
echo Done. Reload the app in your browser to see the new characters.
pause
goto :eof

:failed
echo.
echo The roster update failed. Nothing else was changed.
pause
