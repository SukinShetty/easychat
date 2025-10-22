# Environment Setup Guide - API Keys Configuration

## 🚀 Quick Setup

Copy the environment variables below to create your `.env.local` file:

```bash
cp environment-setup.md .env.local
# Then edit .env.local with your actual API keys
```

## 📋 Complete Environment Variables

```env
# =============================================================================
# EasyChat Platform - Environment Configuration
# =============================================================================
# Copy this to .env.local and fill in your actual API keys
# NEVER commit .env.local to version control!

# =============================================================================
# 🔴 REQUIRED APIs (Essential for core functionality)
# =============================================================================

# Firecrawl API - Web scraping and content extraction
# Get your API key: https://firecrawl.dev/app/api-keys
# Free tier: 100 pages/month, Paid: $20/month for 1K pages
FIRECRAWL_API_KEY=fc-your-firecrawl-api-key-here

# Chroma Vector Database - Semantic search (RAG functionality)
# Local installation: pip install chromadb or use Docker
# Default runs on http://localhost:8000
# For production, use hosted Chroma or run on separate server
CHROMA_SERVER_URL=http://localhost:8000

# MongoDB Database - Primary data storage
# Option 1 (Local): mongodb://localhost:27017/easychat
# Option 2 (Atlas): https://cloud.mongodb.com - Free tier: 512MB
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/easychat?retryWrites=true&w=majority

# AI Model API - Choose at least ONE of the following:

# OpenAI API (Recommended)
# Get your API key: https://platform.openai.com/api-keys
# Pay-per-token pricing, ~$0.002/1K tokens for GPT-3.5
OPENAI_API_KEY=sk-your-openai-api-key-here

# Anthropic API (Alternative)
# Get your API key: https://console.anthropic.com
# Pay-per-token pricing, competitive with OpenAI
ANTHROPIC_API_KEY=sk-ant-your-anthropic-api-key-here

# Groq API (Fast & Free tier available)
# Get your API key: https://console.groq.com
# Free tier available, very fast inference
GROQ_API_KEY=gsk_your-groq-api-key-here

# =============================================================================
# 🟡 RECOMMENDED APIs (Enhanced functionality)
# =============================================================================

# Upstash Redis - Caching and session storage
# Get your credentials: https://console.upstash.com -> Create Redis Database
# Free tier: 10K commands/day, Paid: $15/month for 100K commands/day
UPSTASH_REDIS_REST_URL=https://your-redis-database-url.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-upstash-redis-token-here

# =============================================================================
# 🟢 OPTIONAL APIs (Specific features)
# =============================================================================

# Stripe Payment Processing - For booking payments and subscriptions
# Get your API keys: https://dashboard.stripe.com/apikeys
# Pricing: 2.9% + 30¢ per transaction
STRIPE_PUBLISHABLE_KEY=pk_test_your-stripe-publishable-key-here
STRIPE_SECRET_KEY=sk_test_your-stripe-secret-key-here
STRIPE_WEBHOOK_SECRET=whsec_your-stripe-webhook-secret-here

# Email Service - For notifications (Choose one)
# SendGrid (https://sendgrid.com)
SENDGRID_API_KEY=SG.your-sendgrid-api-key-here
SENDGRID_FROM_EMAIL=noreply@yourdomain.com

# Mailgun (https://mailgun.com)
MAILGUN_API_KEY=your-mailgun-api-key-here
MAILGUN_DOMAIN=your-mailgun-domain.com

# AWS SES (https://aws.amazon.com/ses/)
AWS_ACCESS_KEY_ID=your-aws-access-key-here
AWS_SECRET_ACCESS_KEY=your-aws-secret-key-here
AWS_REGION=us-east-1

# SMS Service - For SMS notifications (Choose one)
# Twilio (https://twilio.com)
TWILIO_ACCOUNT_SID=your-twilio-account-sid-here
TWILIO_AUTH_TOKEN=your-twilio-auth-token-here
TWILIO_PHONE_NUMBER=+1234567890

# =============================================================================
# 🔐 AUTHENTICATION & SECURITY
# =============================================================================

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-super-secret-nextauth-key-here-make-it-long-and-random

# Admin Credentials (create admin user in MongoDB)
# Default admin email/password for initial setup
ADMIN_EMAIL=admin@easychat.com
ADMIN_PASSWORD=your-secure-admin-password

# JWT Secret for API authentication
JWT_SECRET=your-jwt-secret-key-here-also-make-it-long-and-random

# Encryption key for sensitive data
ENCRYPTION_KEY=your-32-character-encryption-key-here

# =============================================================================
# 📱 APPLICATION SETTINGS
# =============================================================================

# Application Environment
NODE_ENV=development
PORT=3000

# Widget Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000  # Change to your production URL

# File Upload Configuration
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760  # 10MB in bytes

# Application URLs
APP_URL=http://localhost:3000
API_URL=http://localhost:3000/api

# Feature Flags
ENABLE_STRIPE_PAYMENTS=true
ENABLE_EMAIL_NOTIFICATIONS=true
ENABLE_SMS_NOTIFICATIONS=false
ENABLE_ANALYTICS=true
DISABLE_CHATBOT_CREATION=false

# Rate Limiting
RATE_LIMIT_REQUESTS_PER_MINUTE=100
RATE_LIMIT_WINDOW_MS=60000

# =============================================================================
# 🔧 OPTIONAL INTEGRATIONS
# =============================================================================

# Google Analytics (Optional)
GOOGLE_ANALYTICS_ID=G-XXXXXXXXXX

# Sentry Error Tracking (Optional)
SENTRY_DSN=https://your-sentry-dsn-here.ingest.sentry.io/project-id

# PostHog Analytics (Optional)
POSTHOG_KEY=phc_your-posthog-key-here
POSTHOG_HOST=https://app.posthog.com

# Crisp Chat Support (Optional)
CRISP_WEBSITE_ID=your-crisp-website-id-here
```

## 🎯 Step-by-Step Setup Instructions

### 1. Create Your Environment File
```bash
# Create the environment file
touch .env.local

# Copy the template above into .env.local
# Then follow the steps below to get each API key
```

### 2. Get Required API Keys (In Order of Priority)

#### **🔴 Priority 1: Firecrawl API**
1. Visit https://firecrawl.dev/app/api-keys
2. Sign up for a free account
3. Create an API key
4. Add to `.env.local`: `FIRECRAWL_API_KEY=fc-your-key`

#### **🔴 Priority 2: Upstash Vector Database**
1. Visit https://console.upstash.com
2. Sign up for a free account
3. Create a new Vector Database
4. Copy the REST URL and Token
5. Add to `.env.local`:
   ```
   UPSTASH_VECTOR_REST_URL=https://your-url.upstash.io
   UPSTASH_VECTOR_REST_TOKEN=your-token
   ```

#### **🔴 Priority 3: MongoDB**
**Option A: MongoDB Atlas (Recommended)**
1. Visit https://cloud.mongodb.com
2. Sign up for a free account
3. Create a free cluster (512MB)
4. Create a database user
5. Get connection string
6. Add to `.env.local`: `MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/easychat`

**Option B: Local MongoDB**
1. Install MongoDB locally
2. Start MongoDB service
3. Add to `.env.local`: `MONGODB_URI=mongodb://localhost:27017/easychat`

#### **🔴 Priority 4: AI Model API (Choose One)**

**Option A: OpenAI (Recommended)**
1. Visit https://platform.openai.com/api-keys
2. Sign up and add payment method
3. Create API key
4. Add to `.env.local`: `OPENAI_API_KEY=sk-your-key`

**Option B: Groq (Free Tier Available)**
1. Visit https://console.groq.com
2. Sign up for free account
3. Create API key
4. Add to `.env.local`: `GROQ_API_KEY=gsk_your-key`

**Option C: Anthropic**
1. Visit https://console.anthropic.com
2. Sign up and add payment method
3. Create API key
4. Add to `.env.local`: `ANTHROPIC_API_KEY=sk-ant-your-key`

### 3. Generate Security Keys
```bash
# Generate NextAuth secret
openssl rand -base64 32

# Generate JWT secret
openssl rand -base64 32

# Generate encryption key
openssl rand -base64 32
```

Add these to your `.env.local`:
```env
NEXTAUTH_SECRET=generated-secret-here
JWT_SECRET=generated-jwt-secret-here
ENCRYPTION_KEY=generated-encryption-key-here
```

### 4. Optional APIs (Add Later)

#### **Upstash Redis (Recommended for Performance)**
1. Visit https://console.upstash.com
2. Create Redis Database
3. Add credentials to `.env.local`

#### **Stripe (For Payments)**
1. Visit https://dashboard.stripe.com/apikeys
2. Get test keys
3. Add to `.env.local`

## 🧪 Test Your Setup

### 1. Verify Required Variables
```bash
# Check if all required variables are set
node -e "
const required = [
  'FIRECRAWL_API_KEY',
  'UPSTASH_VECTOR_REST_URL',
  'UPSTASH_VECTOR_REST_TOKEN',
  'MONGODB_URI',
  'NEXTAUTH_SECRET',
  'JWT_SECRET'
];

require('dotenv').config({ path: '.env.local' });

required.forEach(key => {
  if (!process.env[key]) {
    console.log('❌ Missing:', key);
  } else {
    console.log('✅ Set:', key);
  }
});
"
```

### 2. Test API Connections
```bash
# Start the development server
npm run dev

# Visit the health check endpoint
curl http://localhost:3000/api/health

# Check if APIs are working
curl http://localhost:3000/api/test-connections
```

## 💰 Cost Breakdown

### **Free Tier (Development)**
- **Firecrawl**: $0 (100 pages/month)
- **Upstash Vector**: $0 (10K vectors)
- **Upstash Redis**: $0 (10K commands/day)
- **MongoDB Atlas**: $0 (512MB)
- **OpenAI**: ~$5-20 (pay-as-you-go)
- **Total**: ~$5-20/month

### **Production Scale**
- **Firecrawl**: $20/month (1K pages)
- **Upstash Vector**: $25/month (100K vectors)
- **Upstash Redis**: $15/month (100K commands/day)
- **MongoDB Atlas**: $57/month (2GB cluster)
- **OpenAI**: $50-200/month (based on usage)
- **Stripe**: 2.9% + 30¢ per transaction
- **Total**: ~$167-317/month + transaction fees

## 🔒 Security Best Practices

1. **Never commit `.env.local`** to version control
2. **Use different keys** for development and production
3. **Rotate keys regularly** (every 3-6 months)
4. **Monitor usage** for unusual activity
5. **Set billing alerts** to avoid surprises
6. **Use strong secrets** (minimum 32 characters)

## 🚨 Troubleshooting

### Common Issues

**"Missing environment variable"**
- Check if `.env.local` exists in project root
- Ensure variable names match exactly
- Restart development server after changes

**"API key invalid"**
- Verify key format matches the expected pattern
- Check if key has proper permissions
- Try regenerating the key

**"Database connection failed"**
- Verify MongoDB URI format
- Check network access (Atlas whitelist)
- Confirm database user credentials

**"Vector database error"**
- Ensure Upstash Vector database is created
- Verify URL and token are correct
- Check if database is in the correct region

## 📞 Support

If you need help setting up API keys:
1. Check the provider's documentation
2. Contact the API provider's support
3. Join our Discord community
4. Open a GitHub issue with details (no API keys!)

## ✅ Final Checklist

Before running the application:

- [ ] Created `.env.local` file
- [ ] Added Firecrawl API key
- [ ] Added Upstash Vector credentials
- [ ] Added MongoDB URI
- [ ] Added at least one AI model API key
- [ ] Generated security secrets
- [ ] Tested API connections
- [ ] Verified all required variables are set

Once complete, run:
```bash
npm run dev
```

Visit http://localhost:3000 to start using the EasyChat platform! 