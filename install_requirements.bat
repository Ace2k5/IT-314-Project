@echo off
cd /d "%~dp0"
uv sync
if errorlevel 1 goto :install_failed

cd /d "%~dp0\src\WebSys"
call npm install
if errorlevel 1 goto :install_failed

echo === Dependencies installed ===
pause
exit /b 0

:install_failed
echo === Dependency installation failed. See the error above. ===
pause
exit /b 1
