#!/bin/bash

echo "🔧 Fixing EasyChat dependencies and TypeScript configuration..."

# Install missing TypeScript type definitions
echo "📦 Installing missing TypeScript dependencies..."
npm install --save-dev @types/react@^18.2.37 @types/react-dom@^18.2.15 @types/node@^20.9.0

# Install missing authentication dependencies
echo "🔐 Installing authentication dependencies..."
npm install @next-auth/mongodb-adapter mongodb@^6.3.0

# Install missing UI dependencies
echo "🎨 Installing UI dependencies..."
npm install lucide-react@^0.292.0

# Create next-env.d.ts if it doesn't exist
echo "📝 Creating Next.js TypeScript declarations..."
if [ ! -f "next-env.d.ts" ]; then
  cat > next-env.d.ts << 'EOF'
/// <reference types="next" />
/// <reference types="next/image-types/global" />

// NOTE: This file should not be edited
// see https://nextjs.org/docs/basic-features/typescript for more information.
EOF
fi

# Update tsconfig.json to ensure proper JSX handling
echo "⚙️ Updating TypeScript configuration..."
cat > tsconfig.json << 'EOF'
{
  "compilerOptions": {
    "target": "es5",
    "lib": ["dom", "dom.iterable", "es6"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": false,
    "forceConsistentCasingInFileNames": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "node",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "baseUrl": ".",
    "paths": {
      "@/*": ["./*"],
      "@/components/*": ["./components/*"],
      "@/lib/*": ["./lib/*"],
      "@/hooks/*": ["./hooks/*"],
      "@/types/*": ["./types/*"],
      "@/utils/*": ["./utils/*"]
    }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
EOF

# Create environment template
echo "🌍 Creating environment template..."
cat > .env.example << 'EOF'
# =============================================================================
# 🗄️ DATABASE CONFIGURATION
# =============================================================================

# MongoDB Connection (Required)
MONGODB_URI=mongodb://localhost:27017/easychat

# Redis Cache (Optional but recommended)
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

# =============================================================================
# 🧠 AI & VECTOR DATABASE
# =============================================================================

# Vector Database for RAG (Required)
UPSTASH_VECTOR_REST_URL=
UPSTASH_VECTOR_REST_TOKEN=

# AI Model APIs (At least one required)
OPENAI_API_KEY=
ANTHROPIC_API_KEY=
GROQ_API_KEY=

# Web Scraping (Required for chatbot training)
FIRECRAWL_API_KEY=

# =============================================================================
# 🔐 AUTHENTICATION & SECURITY
# =============================================================================

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-super-secret-nextauth-key-here-make-it-long-and-random

# JWT Secret for API authentication
JWT_SECRET=your-jwt-secret-key-here-also-make-it-long-and-random

# Encryption key for sensitive data
ENCRYPTION_KEY=your-32-character-encryption-key-here

# =============================================================================
# 💳 PAYMENT PROCESSING
# =============================================================================

# Stripe (Optional - for payment features)
STRIPE_PUBLISHABLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

# =============================================================================
# 📱 APPLICATION SETTINGS
# =============================================================================

# Application Environment
NODE_ENV=development
PORT=3000

# Application URLs
APP_URL=http://localhost:3000
API_URL=http://localhost:3000/api
EOF

echo "✅ Dependencies and configuration fixed!"
echo ""
echo "📋 Next steps:"
echo "1. Copy .env.example to .env.local: cp .env.example .env.local"
echo "2. Fill in your API keys in .env.local"
echo "3. Run: npm run dev"
echo ""
echo "🚀 Your EasyChat platform is ready to launch!" 