#!/bin/bash

# EasyChat Agno Setup Script
# Sets up the Agno backend and integrates with Next.js frontend

set -e

echo "🚀 EasyChat Agno Integration Setup"
echo "=================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

# Check if Python 3.11+ is installed
check_python() {
    print_info "Checking Python installation..."
    
    if command -v python3 &> /dev/null; then
        PYTHON_VERSION=$(python3 --version | cut -d' ' -f2 | cut -d'.' -f1,2)
        REQUIRED_VERSION="3.11"
        
        if [ "$(printf '%s\n' "$REQUIRED_VERSION" "$PYTHON_VERSION" | sort -V | head -n1)" = "$REQUIRED_VERSION" ]; then
            print_status "Python $PYTHON_VERSION found"
        else
            print_error "Python 3.11+ required, found $PYTHON_VERSION"
            exit 1
        fi
    else
        print_error "Python 3 not found. Please install Python 3.11+"
        exit 1
    fi
}

# Check if Node.js is installed
check_nodejs() {
    print_info "Checking Node.js installation..."
    
    if command -v node &> /dev/null; then
        NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
        if [ "$NODE_VERSION" -ge 18 ]; then
            print_status "Node.js $(node --version) found"
        else
            print_error "Node.js 18+ required"
            exit 1
        fi
    else
        print_error "Node.js not found. Please install Node.js 18+"
        exit 1
    fi
}

# Setup Python virtual environment
setup_python_env() {
    print_info "Setting up Python virtual environment..."
    
    cd agno_backend
    
    if [ ! -d "venv" ]; then
        python3 -m venv venv
        print_status "Virtual environment created"
    else
        print_warning "Virtual environment already exists"
    fi
    
    source venv/bin/activate
    
    print_info "Installing Python dependencies..."
    pip install --upgrade pip
    pip install -r requirements.txt
    
    print_status "Python dependencies installed"
    cd ..
}

# Setup environment variables
setup_environment() {
    print_info "Setting up environment variables..."
    
    if [ ! -f ".env.local" ]; then
        cp .env.example .env.local
        print_status ".env.local created from example"
        print_warning "Please edit .env.local with your API keys"
    else
        print_warning ".env.local already exists"
    fi
    
    # Check if required variables are set
    if grep -q "OPENAI_API_KEY=$" .env.local || grep -q "ANTHROPIC_API_KEY=$" .env.local; then
        print_warning "Please set your AI API keys in .env.local"
    fi
    
    if grep -q "UPSTASH_VECTOR_REST_URL=$" .env.local; then
        print_warning "Please set your Upstash Vector database credentials in .env.local"
    fi
}

# Setup Next.js dependencies
setup_nextjs() {
    print_info "Setting up Next.js dependencies..."
    
    if [ ! -d "node_modules" ]; then
        npm install
        print_status "Node.js dependencies installed"
    else
        print_info "Updating Node.js dependencies..."
        npm update
        print_status "Node.js dependencies updated"
    fi
}

# Test Agno backend
test_agno_backend() {
    print_info "Testing Agno backend..."
    
    cd agno_backend
    source venv/bin/activate
    
    # Start server in background
    python agno_server.py &
    SERVER_PID=$!
    
    # Wait for server to start
    sleep 5
    
    # Test health endpoint
    if curl -s http://localhost:8000/health > /dev/null; then
        print_status "Agno backend is running successfully"
        
        # Run demo
        if [ "$1" = "--demo" ]; then
            print_info "Running demo scenarios..."
            python ../demo/agno_demo.py --scenario health
        fi
    else
        print_error "Agno backend failed to start"
    fi
    
    # Stop server
    kill $SERVER_PID 2>/dev/null || true
    cd ..
}

# Test Next.js integration
test_nextjs_integration() {
    print_info "Testing Next.js integration..."
    
    # Start Agno backend
    cd agno_backend
    source venv/bin/activate
    python agno_server.py &
    AGNO_PID=$!
    cd ..
    
    # Start Next.js in background
    npm run dev &
    NEXTJS_PID=$!
    
    # Wait for both servers
    sleep 10
    
    # Test integration
    if curl -s http://localhost:3000/api/agno/health > /dev/null; then
        print_status "Next.js integration working"
    else
        print_warning "Next.js integration test failed"
    fi
    
    # Stop servers
    kill $AGNO_PID $NEXTJS_PID 2>/dev/null || true
}

# Create deployment scripts
create_deployment_scripts() {
    print_info "Creating deployment scripts..."
    
    # Start script
    cat > start-agno.sh << 'EOF'
#!/bin/bash
# Start Agno backend
cd agno_backend
source venv/bin/activate
export PYTHONPATH=$PWD:$PYTHONPATH
uvicorn agno_server:app --host 0.0.0.0 --port 8000 --reload
EOF
    
    chmod +x start-agno.sh
    
    # Development script
    cat > dev-with-agno.sh << 'EOF'
#!/bin/bash
# Start both Agno backend and Next.js frontend
echo "🚀 Starting EasyChat with Agno..."

# Start Agno backend
cd agno_backend
source venv/bin/activate
uvicorn agno_server:app --host 0.0.0.0 --port 8000 --reload &
AGNO_PID=$!
cd ..

# Start Next.js
npm run dev &
NEXTJS_PID=$!

echo "🔗 Agno Backend: http://localhost:8000"
echo "🔗 Next.js Frontend: http://localhost:3000"
echo "🔗 Health Check: http://localhost:8000/health"

# Wait for interrupt
trap "kill $AGNO_PID $NEXTJS_PID 2>/dev/null; exit" INT TERM

wait
EOF
    
    chmod +x dev-with-agno.sh
    
    print_status "Deployment scripts created"
}

# Print setup summary
print_summary() {
    echo ""
    echo "🎉 Setup Complete!"
    echo "=================="
    echo ""
    print_info "What's been set up:"
    echo "  ✅ Python virtual environment (agno_backend/venv)"
    echo "  ✅ Agno framework and dependencies"
    echo "  ✅ Next.js integration"
    echo "  ✅ Environment configuration"
    echo "  ✅ Deployment scripts"
    echo ""
    print_info "Next steps:"
    echo "  1. Edit .env.local with your API keys"
    echo "  2. Run: ./dev-with-agno.sh"
    echo "  3. Test: python demo/agno_demo.py"
    echo ""
    print_info "Useful commands:"
    echo "  • Start Agno only: ./start-agno.sh"
    echo "  • Start both services: ./dev-with-agno.sh"
    echo "  • Run demo: cd agno_backend && python ../demo/agno_demo.py"
    echo "  • Health check: curl http://localhost:8000/health"
    echo ""
    print_warning "Remember to set your API keys in .env.local!"
}

# Main setup flow
main() {
    check_python
    check_nodejs
    setup_python_env
    setup_environment
    setup_nextjs
    create_deployment_scripts
    
    if [ "$1" = "--test" ]; then
        test_agno_backend --demo
        test_nextjs_integration
    fi
    
    print_summary
}

# Run main function with arguments
main "$@"