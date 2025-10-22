# EasyChat Agno Setup Script for Windows PowerShell
# Sets up the Agno backend and integrates with Next.js frontend

param(
    [switch]$Test,
    [switch]$Demo
)

# Enable strict mode for better error handling
Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

Write-Host "🚀 EasyChat Agno Integration Setup (Windows)" -ForegroundColor Green
Write-Host "============================================" -ForegroundColor Green

# Function to print colored output
function Write-Status {
    param([string]$Message)
    Write-Host "✅ $Message" -ForegroundColor Green
}

function Write-Warning {
    param([string]$Message)
    Write-Host "⚠️  $Message" -ForegroundColor Yellow
}

function Write-Error {
    param([string]$Message)
    Write-Host "❌ $Message" -ForegroundColor Red
}

function Write-Info {
    param([string]$Message)
    Write-Host "ℹ️  $Message" -ForegroundColor Blue
}

# Check if Python 3.11+ is installed
function Test-Python {
    Write-Info "Checking Python installation..."
    
    try {
        $pythonVersion = python --version 2>&1
        if ($pythonVersion -match "Python (\d+)\.(\d+)") {
            $majorVersion = [int]$Matches[1]
            $minorVersion = [int]$Matches[2]
            
            if ($majorVersion -ge 3 -and $minorVersion -ge 11) {
                Write-Status "Python $($Matches[0]) found"
                return $true
            } else {
                Write-Error "Python 3.11+ required, found $($Matches[0])"
                return $false
            }
        } else {
            Write-Error "Could not determine Python version"
            return $false
        }
    } catch {
        Write-Error "Python not found. Please install Python 3.11+ from https://python.org"
        return $false
    }
}

# Check if Node.js is installed
function Test-NodeJS {
    Write-Info "Checking Node.js installation..."
    
    try {
        $nodeVersion = node --version 2>&1
        if ($nodeVersion -match "v(\d+)\.") {
            $majorVersion = [int]$Matches[1]
            if ($majorVersion -ge 18) {
                Write-Status "Node.js $nodeVersion found"
                return $true
            } else {
                Write-Error "Node.js 18+ required, found $nodeVersion"
                return $false
            }
        } else {
            Write-Error "Could not determine Node.js version"
            return $false
        }
    } catch {
        Write-Error "Node.js not found. Please install Node.js 18+ from https://nodejs.org"
        return $false
    }
}

# Setup Python virtual environment
function Setup-PythonEnv {
    Write-Info "Setting up Python virtual environment..."
    
    if (-not (Test-Path "agno_backend")) {
        Write-Error "agno_backend directory not found"
        return $false
    }
    
    Set-Location "agno_backend"
    
    if (-not (Test-Path "venv")) {
        python -m venv venv
        Write-Status "Virtual environment created"
    } else {
        Write-Warning "Virtual environment already exists"
    }
    
    # Activate virtual environment
    & ".\venv\Scripts\Activate.ps1"
    
    Write-Info "Installing Python dependencies..."
    python -m pip install --upgrade pip
    pip install -r requirements.txt
    
    Write-Status "Python dependencies installed"
    Set-Location ".."
    return $true
}

# Setup environment variables
function Setup-Environment {
    Write-Info "Setting up environment variables..."
    
    if (-not (Test-Path ".env.local")) {
        Copy-Item ".env.example" ".env.local"
        Write-Status ".env.local created from example"
        Write-Warning "Please edit .env.local with your API keys"
    } else {
        Write-Warning ".env.local already exists"
    }
    
    # Check if required variables are set
    $envContent = Get-Content ".env.local" -Raw
    if ($envContent -match "OPENAI_API_KEY=$" -or $envContent -match "ANTHROPIC_API_KEY=$") {
        Write-Warning "Please set your AI API keys in .env.local"
    }
    
    if ($envContent -match "UPSTASH_VECTOR_REST_URL=$") {
        Write-Warning "Please set your Upstash Vector database credentials in .env.local"
    }
}

# Setup Next.js dependencies
function Setup-NextJS {
    Write-Info "Setting up Next.js dependencies..."
    
    if (-not (Test-Path "node_modules")) {
        npm install
        Write-Status "Node.js dependencies installed"
    } else {
        Write-Info "Updating Node.js dependencies..."
        npm update
        Write-Status "Node.js dependencies updated"
    }
}

# Test Agno backend
function Test-AgnoBackend {
    Write-Info "Testing Agno backend..."
    
    Set-Location "agno_backend"
    & ".\venv\Scripts\Activate.ps1"
    
    # Start server in background
    $serverProcess = Start-Process python -ArgumentList "agno_server.py" -PassThru -WindowStyle Hidden
    
    # Wait for server to start
    Start-Sleep -Seconds 5
    
    # Test health endpoint
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:8000/health" -TimeoutSec 10
        if ($response.StatusCode -eq 200) {
            Write-Status "Agno backend is running successfully"
            
            # Run demo if requested
            if ($Demo) {
                Write-Info "Running demo scenarios..."
                python "../demo/agno_demo.py" --scenario health
            }
        }
    } catch {
        Write-Error "Agno backend failed to start"
    } finally {
        # Stop server
        if ($serverProcess -and !$serverProcess.HasExited) {
            Stop-Process -Id $serverProcess.Id -Force
        }
        Set-Location ".."
    }
}

# Test Next.js integration
function Test-NextJSIntegration {
    Write-Info "Testing Next.js integration..."
    
    # Start Agno backend
    Set-Location "agno_backend"
    & ".\venv\Scripts\Activate.ps1"
    $agnoProcess = Start-Process python -ArgumentList "agno_server.py" -PassThru -WindowStyle Hidden
    Set-Location ".."
    
    # Start Next.js in background
    $nextjsProcess = Start-Process npm -ArgumentList "run dev" -PassThru -WindowStyle Hidden
    
    # Wait for both servers
    Start-Sleep -Seconds 10
    
    # Test integration
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:3000/api/agno/health" -TimeoutSec 10
        if ($response.StatusCode -eq 200) {
            Write-Status "Next.js integration working"
        }
    } catch {
        Write-Warning "Next.js integration test failed"
    } finally {
        # Stop servers
        if ($agnoProcess -and !$agnoProcess.HasExited) {
            Stop-Process -Id $agnoProcess.Id -Force
        }
        if ($nextjsProcess -and !$nextjsProcess.HasExited) {
            Stop-Process -Id $nextjsProcess.Id -Force
        }
    }
}

# Create deployment scripts
function New-DeploymentScripts {
    Write-Info "Creating deployment scripts..."
    
    # Start script for Windows
    @"
@echo off
REM Start Agno backend
cd agno_backend
call venv\Scripts\activate.bat
set PYTHONPATH=%CD%;%PYTHONPATH%
uvicorn agno_server:app --host 0.0.0.0 --port 8000 --reload
"@ | Out-File -FilePath "start-agno.bat" -Encoding ASCII
    
    # Development script for Windows
    @"
@echo off
echo 🚀 Starting EasyChat with Agno...

REM Start Agno backend
cd agno_backend
call venv\Scripts\activate.bat
start /B uvicorn agno_server:app --host 0.0.0.0 --port 8000 --reload
cd ..

REM Start Next.js
start /B npm run dev

echo 🔗 Agno Backend: http://localhost:8000
echo 🔗 Next.js Frontend: http://localhost:3000
echo 🔗 Health Check: http://localhost:8000/health
echo.
echo Press Ctrl+C to stop all services
pause
"@ | Out-File -FilePath "dev-with-agno.bat" -Encoding ASCII
    
    Write-Status "Deployment scripts created"
}

# Print setup summary
function Show-Summary {
    Write-Host ""
    Write-Host "🎉 Setup Complete!" -ForegroundColor Green
    Write-Host "==================" -ForegroundColor Green
    Write-Host ""
    Write-Info "What's been set up:"
    Write-Host "  ✅ Python virtual environment (agno_backend\venv)"
    Write-Host "  ✅ Agno framework and dependencies"
    Write-Host "  ✅ Next.js integration"
    Write-Host "  ✅ Environment configuration"
    Write-Host "  ✅ Deployment scripts"
    Write-Host ""
    Write-Info "Next steps:"
    Write-Host "  1. Edit .env.local with your API keys"
    Write-Host "  2. Run: .\dev-with-agno.bat"
    Write-Host "  3. Test: python demo\agno_demo.py"
    Write-Host ""
    Write-Info "Useful commands:"
    Write-Host "  • Start Agno only: .\start-agno.bat"
    Write-Host "  • Start both services: .\dev-with-agno.bat"
    Write-Host "  • Run demo: cd agno_backend && python ..\demo\agno_demo.py"
    Write-Host "  • Health check: curl http://localhost:8000/health"
    Write-Host ""
    Write-Warning "Remember to set your API keys in .env.local!"
}

# Main setup flow
function Start-Setup {
    if (-not (Test-Python)) {
        exit 1
    }
    
    if (-not (Test-NodeJS)) {
        exit 1
    }
    
    if (-not (Setup-PythonEnv)) {
        exit 1
    }
    
    Setup-Environment
    Setup-NextJS
    New-DeploymentScripts
    
    if ($Test) {
        Test-AgnoBackend
        Test-NextJSIntegration
    }
    
    Show-Summary
}

# Run main function
try {
    Start-Setup
} catch {
    Write-Error "Setup failed: $($_.Exception.Message)"
    exit 1
}