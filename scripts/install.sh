#!/bin/bash

# EasyChat Platform Installation Script
# This script sets up the complete EasyChat platform

set -e

echo "🚀 EasyChat Platform Installation"
echo "================================="

# Check for required tools
check_requirements() {
    echo "🔍 Checking requirements..."
    
    if ! command -v node &> /dev/null; then
        echo "❌ Node.js is not installed. Please install Node.js 18+ from https://nodejs.org/"
        exit 1
    fi

    if ! command -v npm &> /dev/null; then
        echo "❌ npm is not installed. Please install npm"
        exit 1
    fi

    NODE_VERSION=$(node --version | cut -d'v' -f2 | cut -d'.' -f1)
    if [ "$NODE_VERSION" -lt 18 ]; then
        echo "❌ Node.js version 18+ is required. Current version: $(node --version)"
        exit 1
    fi

    echo "✅ Node.js $(node --version) found"
    echo "✅ npm $(npm --version) found"
}

# Install dependencies
install_dependencies() {
    echo "📦 Installing dependencies..."
    npm install
    
    if [ $? -eq 0 ]; then
        echo "✅ Dependencies installed successfully"
    else
        echo "❌ Failed to install dependencies"
        exit 1
    fi
}

# Setup environment variables
setup_environment() {
    echo "🔧 Setting up environment variables..."
    
    if [ ! -f .env.local ]; then
        cp .env.example .env.local 2>/dev/null || cat > .env.local << EOL
# Database
MONGODB_URI=mongodb://localhost:27017/easychat
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

# Vector Database
UPSTASH_VECTOR_REST_URL=
UPSTASH_VECTOR_REST_TOKEN=

# AI Models
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
GROQ_API_KEY=

# Firecrawl
FIRECRAWL_API_KEY=

# Authentication
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=$(openssl rand -base64 32)

# Stripe (for payments)
STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

# General
NODE_ENV=development
PORT=3000

# Security
JWT_SECRET=$(openssl rand -base64 32)
ENCRYPTION_KEY=$(openssl rand -base64 32)
EOL
        echo "✅ Created .env.local file"
        echo "⚠️  Please update the API keys in .env.local"
    else
        echo "✅ .env.local already exists"
    fi
}

# Setup database
setup_database() {
    echo "🗄️  Setting up database..."
    
    # Check if MongoDB is running
    if command -v mongosh &> /dev/null; then
        echo "✅ MongoDB tools found"
    elif command -v mongo &> /dev/null; then
        echo "✅ MongoDB tools found"
    else
        echo "⚠️  MongoDB not found locally. Please ensure you have:"
        echo "   - MongoDB running locally, or"
        echo "   - MongoDB Atlas connection string in MONGODB_URI"
    fi
}

# Build the application
build_application() {
    echo "🏗️  Building application..."
    
    # Type check
    npm run type-check
    if [ $? -eq 0 ]; then
        echo "✅ Type check passed"
    else
        echo "❌ Type check failed"
        exit 1
    fi

    # Build
    npm run build
    if [ $? -eq 0 ]; then
        echo "✅ Build completed successfully"
    else
        echo "❌ Build failed"
        exit 1
    fi
}

# Setup API keys guide
show_api_keys_guide() {
    echo ""
    echo "🔑 API Keys Setup Guide"
    echo "======================="
    echo ""
    echo "To complete the setup, you need to obtain the following API keys:"
    echo ""
    echo "1. 🌐 Firecrawl API Key (Required for web scraping)"
    echo "   - Visit: https://firecrawl.dev/app/api-keys"
    echo "   - Sign up and get your API key"
    echo "   - Add to .env.local: FIRECRAWL_API_KEY=your_key"
    echo ""
    echo "2. 🗃️  Upstash Vector Database (Required for RAG)"
    echo "   - Visit: https://console.upstash.com"
    echo "   - Create a Vector Database"
    echo "   - Add to .env.local: UPSTASH_VECTOR_REST_URL and UPSTASH_VECTOR_REST_TOKEN"
    echo ""
    echo "3. 🗃️  Upstash Redis (Required for caching)"
    echo "   - Visit: https://console.upstash.com"
    echo "   - Create a Redis Database"
    echo "   - Add to .env.local: UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN"
    echo ""
    echo "4. 🤖 AI Model API Keys (At least one required)"
    echo "   - OpenAI: https://platform.openai.com/api-keys"
    echo "   - Anthropic: https://console.anthropic.com/"
    echo "   - Groq: https://console.groq.com/"
    echo ""
    echo "5. 💳 Stripe (Optional, for payments)"
    echo "   - Visit: https://dashboard.stripe.com/apikeys"
    echo "   - Get your publishable and secret keys"
    echo ""
    echo "6. 🗄️  MongoDB (Required for data storage)"
    echo "   - Local: mongodb://localhost:27017/easychat"
    echo "   - Atlas: https://cloud.mongodb.com/"
    echo ""
}

# Main installation process
main() {
    echo "Starting EasyChat Platform installation..."
    echo ""
    
    check_requirements
    install_dependencies
    setup_environment
    setup_database
    build_application
    
    echo ""
    echo "🎉 Installation completed successfully!"
    echo ""
    echo "📋 Next steps:"
    echo "1. Update API keys in .env.local"
    echo "2. Run 'npm run dev' to start the development server"
    echo "3. Visit http://localhost:3000 to access the platform"
    echo ""
    
    show_api_keys_guide
    
    echo ""
    echo "📚 Documentation:"
    echo "- README.md - Complete setup guide"
    echo "- /docs - API documentation"
    echo "- /examples - Usage examples"
    echo ""
    echo "🆘 Need help? Contact support@easychat.com"
}

# Run the installation
main "$@" 