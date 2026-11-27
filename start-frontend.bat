@echo off
echo ============================================
echo   CareerPilot - Starting Frontend Dev Server
echo ============================================
echo.

set FRONTEND_DIR=%~dp0frontend
cd /d "%FRONTEND_DIR%"

echo Starting Vite dev server on http://localhost:5173 ...
echo.
echo Press Ctrl+C to stop.
echo.
npm run dev
pause
