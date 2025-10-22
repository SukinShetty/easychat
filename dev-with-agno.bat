@echo off
REM Start both EasyChat frontend and Agno backend
echo 🚀 Starting EasyChat with Agno AI Enhancement...
echo.

REM Check if setup has been run
if not exist agno_backend\venv (
    echo ❌ Agno backend not set up. Please run setup first.
    echo Run: scripts\setup-agno.ps1
    pause
    exit /b 1
)

if not exist node_modules (
    echo ❌ Node.js dependencies not installed. Please run setup first.
    echo Run: npm install
    pause
    exit /b 1
)

REM Start Agno backend in background
echo 🤖 Starting Agno Backend...
cd agno_backend
call venv\Scripts\activate.bat
start /B uvicorn agno_server:app --host 0.0.0.0 --port 8000 --reload
cd ..

REM Wait a moment for backend to start
timeout /t 3 /nobreak >nul

REM Start Next.js frontend
echo 🎨 Starting Next.js Frontend...
start /B npm run dev

echo.
echo 🎉 EasyChat with Agno AI is starting up!
echo.
echo 🔗 Services will be available at:
echo   📱 Frontend: http://localhost:3000
echo   🤖 Agno Backend: http://localhost:8000
echo   💚 Health Check: http://localhost:8000/health
echo   📚 API Docs: http://localhost:8000/docs
echo.
echo 🧪 To test the integration:
echo   python demo\agno_demo.py --scenario all
echo.
echo Press any key to stop all services...
pause >nul

REM Kill all node and python processes (be careful in production!)
echo 🛑 Stopping services...
taskkill /f /im node.exe 2>nul
taskkill /f /im python.exe 2>nul

echo ✅ All services stopped.
pause