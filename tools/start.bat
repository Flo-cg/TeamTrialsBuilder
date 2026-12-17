@echo off
setlocal
cd /d "%~dp0.."

where node >nul 2>nul
if %errorlevel%==0 (
  node "tools\serve.mjs"
  goto :eof
)

where py >nul 2>nul
if %errorlevel%==0 (
  start "" "http://127.0.0.1:8765/"
  py -m http.server 8765 --bind 127.0.0.1
  goto :eof
)

where python >nul 2>nul
if %errorlevel%==0 (
  start "" "http://127.0.0.1:8765/"
  python -m http.server 8765 --bind 127.0.0.1
  goto :eof
)

echo.
echo Could not find Node.js or Python.
echo You can still open index.html directly in your browser.
echo.
pause
