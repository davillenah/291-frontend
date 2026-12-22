@echo off
rem Screens of the platform on http://localhost:5202 (the API: start-backend.bat of 291-backend).
setlocal
cd /d "%~dp0"
if not exist "node_modules" call npm ci || exit /b 1
if /i "%1"=="console" (npm run dev:console) else (npm run dev:web)
