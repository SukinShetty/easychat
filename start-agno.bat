@echo off
REM Start Agno backend for EasyChat
echo 🚀 Starting EasyChat Agno Backend...

cd agno_backend
if not exist venv (
    echo ❌ Virtual environment not found. Run setup first.
    echo Run: scripts\setup-agno.ps1
    pause
    exit /b 1
)

call venv\Scripts\activate.bat
set PYTHONPATH=%CD%;%PYTHONPATH%

echo 🤖 Agno Backend starting on http://localhost:8000
echo 💚 Health check: http://localhost:8000/health
echo 📚 Docs: http://localhost:8000/docs
echo.
echo Press Ctrl+C to stop

uvicorn agno_server:app --host 0.0.0.0 --port 8000 --reload