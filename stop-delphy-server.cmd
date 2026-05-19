@echo off
cd /d "%~dp0"

if not exist ".runtime\delphy-server.pid" (
  echo Delphy server pid file was not found.
  pause
  exit /b 0
)

set /p DELPHY_PID=<".runtime\delphy-server.pid"
if "%DELPHY_PID%"=="" (
  del ".runtime\delphy-server.pid" >nul 2>nul
  echo Delphy server pid file was empty.
  pause
  exit /b 0
)

taskkill /PID %DELPHY_PID% /F >nul 2>nul
del ".runtime\delphy-server.pid" >nul 2>nul
echo Delphy local server stopped.
pause
