@echo off
setlocal
chcp 65001 >nul
title TrekPlan AI - Build EXE
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is not installed or is not in PATH.
  echo Install Node.js LTS from: https://nodejs.org/en/download
  start "" "https://nodejs.org/en/download"
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo [ERROR] npm was not found. Reinstall Node.js LTS.
  pause
  exit /b 1
)

if not exist node_modules (
  echo Dependencies not found. Installing...
  call npm install
  if errorlevel 1 (
    echo [ERROR] npm install failed.
    pause
    exit /b 1
  )
)

echo Building Windows installer and portable EXE...
call npm run dist
if errorlevel 1 (
  echo.
  echo [ERROR] Build failed. Review the error messages above.
  pause
  exit /b 1
)
echo.
echo Build completed. Output is in the release folder.
pause
endlocal
