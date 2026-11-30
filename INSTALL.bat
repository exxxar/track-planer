@echo off
setlocal EnableExtensions
chcp 65001 >nul
title TrekPlan AI - Dependency Installer

cd /d "%~dp0"
if errorlevel 1 (
  echo [ERROR] Cannot enter project folder.
  pause
  exit /b 1
)

if not exist package.json (
  echo [ERROR] package.json not found.
  echo Please extract the ZIP archive completely, then run this file from the extracted folder.
  pause
  exit /b 1
)

where node.exe >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js is missing or not available in PATH.
  echo Install Node.js LTS, then reopen this window.
  start "" "https://nodejs.org/en/download"
  pause
  exit /b 1
)

where npm.cmd >nul 2>nul
if errorlevel 1 (
  echo [ERROR] npm.cmd was not found. Please reinstall Node.js LTS.
  pause
  exit /b 1
)

echo ==================================================
echo TrekPlan AI - Installing dependencies
echo Project folder: %CD%
echo ==================================================
echo.
node.exe --version
call npm.cmd --version
if errorlevel 1 (
  echo [ERROR] npm could not be started.
  pause
  exit /b 1
)

echo.
echo [1/2] Updating npm cache metadata...
call npm.cmd cache verify
if errorlevel 1 echo [WARNING] Cache verification reported an issue. Continuing...

echo.
echo [2/2] Installing packages. This can take several minutes.
echo Installation log: install-log.txt
echo.
call npm.cmd install --verbose > install-log.txt 2>&1
set INSTALL_EXIT=%ERRORLEVEL%

if not "%INSTALL_EXIT%"=="0" (
  echo.
  echo [ERROR] npm install failed. Exit code: %INSTALL_EXIT%
  echo See install-log.txt in this project folder for details.
  echo.
  type install-log.txt
  pause
  exit /b %INSTALL_EXIT%
)

if not exist node_modules\electron\dist\electron.exe (
  echo.
  echo [WARNING] npm reported success, but Electron executable was not found.
  echo Check install-log.txt.
  pause
  exit /b 1
)

echo.
echo ==================================================
echo INSTALLATION COMPLETED SUCCESSFULLY!
echo Now run START.bat to launch TrekPlan AI.
echo ==================================================
pause
endlocal
