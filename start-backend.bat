@echo off
echo ============================================
echo   CareerPilot - Starting Backend Server
echo ============================================
echo.

set PYTHON="C:\Users\LALITHA M\AppData\Local\Programs\Python\Python312\python.exe"
set BACKEND_DIR=%~dp0backend

cd /d "%BACKEND_DIR%"

echo Checking for .env file...
if not exist ".env" (
    echo ERROR: .env file not found!
    echo Please copy .env.example to .env and add your GEMINI_API_KEY
    pause
    exit /b 1
)

echo Starting FastAPI server on http://localhost:8000 ...
echo API Docs: http://localhost:8000/api/docs
echo.
echo Press Ctrl+C to stop.
echo.
%PYTHON% -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
pause
