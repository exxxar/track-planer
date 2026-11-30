@echo off
setlocal EnableExtensions
chcp 65001 >nul
title TrekPlan AI - Start
cd /d "%~dp0"

if not exist package.json (
  echo [ERROR] package.json not found. Extract the full ZIP archive first.
  pause
  exit /b 1
)

where node.exe >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is missing or not available in PATH.
  start "" "https://nodejs.org/en/download"
  pause
  exit /b 1
)

where npm.cmd >nul 2>nul
if errorlevel 1 (
  echo [ERROR] npm.cmd was not found. Reinstall Node.js LTS.
  pause
  exit /b 1
)

if not exist node_modules\electron\dist\electron.exe (
  echo Dependencies are missing or incomplete. Starting installer...
  call INSTALL.bat
  if errorlevel 1 exit /b 1
)

echo Launching TrekPlan AI...
call npm.cmd run start
set START_EXIT=%ERRORLEVEL%
if not "%START_EXIT%"=="0" (
  echo.
  echo [ERROR] App startup failed. See the messages above.
  pause
)
endlocal
