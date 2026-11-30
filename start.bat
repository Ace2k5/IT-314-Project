@echo off
setlocal
cd /d "%~dp0"
uv sync
if errorlevel 1 goto :install_failed

set "preview_python=%~dp0.venv\Scripts\python.exe"
"%preview_python%" "%~dp0scripts\check_preview.py" backend 9999
set "backend_status=%errorlevel%"
if %backend_status% neq 0 if %backend_status% neq 10 goto :startup_failed
"%preview_python%" "%~dp0scripts\check_preview.py" frontend 5173
set "frontend_status=%errorlevel%"
if %frontend_status% neq 0 if %frontend_status% neq 10 goto :startup_failed

cd /d "%~dp0\src\backend"
if %backend_status% equ 10 start "Backend -- Uvicorn" cmd /k "uv run python -m uvicorn main:app --reload --host 127.0.0.1 --port 9999"

cd /d "%~dp0\src\WebSys"
if %frontend_status% equ 10 start "Frontend -- Vite Server" cmd /k "npm run dev -- --host 127.0.0.1 --port 5173 --strictPort"

echo Open GeoSentinel at http://127.0.0.1:5173/
if %backend_status% equ 0 if %frontend_status% equ 0 pause
exit /b 0

:install_failed
echo === Backend dependency setup failed. See the error above. ===
:startup_failed
pause
exit /b 1

