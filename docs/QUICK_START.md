# 🚀 EasyChat Quick Start Guide

Get your AI-powered chatbot platform running in under 10 minutes!

## 📋 Prerequisites Checklist

Before you begin, ensure you have:

- [ ] **Node.js 18+** ([Download](https://nodejs.org/))
- [ ] **Python 3.11+** ([Download](https://python.org/))
- [ ] **Git** ([Download](https://git-scm.com/))
- [ ] **MongoDB** (local installation or [Atlas](https://www.mongodb.com/atlas))
- [ ] **API Keys** (at least one):
  - [ ] OpenAI API Key ([Get here](https://platform.openai.com/api-keys))
  - [ ] Anthropic API Key ([Get here](https://console.anthropic.com/))
  - [ ] Upstash Vector Database ([Get here](https://console.upstash.com/))

## ⚡ Lightning Setup (Automated)

### Option 1: One-Command Setup
```bash
# Clone, setup, and test everything automatically
git clone <your-repo-url>
cd easychat
chmod +x scripts/setup-agno.sh
./scripts/setup-agno.sh --test
```

**That's it!** 🎉 The script will:
- ✅ Install all dependencies (Node.js + Python)
- ✅ Setup virtual environments
- ✅ Create configuration files
- ✅ Start both frontend and backend
- ✅ Run integration tests

---

## 🔧 Manual Setup (Step-by-Step)

### Step 1: Clone & Install

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd easychat

# 2. Install Node.js dependencies
npm install

# 3. Setup Python backend
cd agno_backend
python -m venv venv

# Activate virtual environment
# For Windows PowerShell:
# .\venv\Scripts\Activate.ps1
# For Windows Command Prompt:
# .\venv\Scripts\activate.bat
# For macOS/Linux:
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt
cd ..
```

### Step 2: Environment Configuration

```bash
# 1. Copy environment template
cp .env.example .env.local

# 2. Edit .env.local with your API keys
```

**Required Environment Variables:**
```bash
# AI Models (at least one required)
OPENAI_API_KEY=sk-your-openai-key-here
ANTHROPIC_API_KEY=sk-ant-your-anthropic-key-here

# Databases
MONGODB_URI=mongodb://localhost:27017/easychat
UPSTASH_VECTOR_REST_URL=https://your-vector-db.upstash.io
UPSTASH_VECTOR_REST_TOKEN=your-vector-token

# Agno Backend
AGNO_BACKEND_URL=http://localhost:8000

# Authentication
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-super-secret-key-here
```

### Step 3: Start Services

**Terminal 1: Agno AI Backend**
```bash
cd agno_backend
source venv/bin/activate  # Windows: venv\Scripts\activate
python agno_server.py
```

**Terminal 2: Next.js Frontend**
```bash
npm run dev
```

### Step 4: Verify Setup

**Check Services:**
- 🌐 Frontend: http://localhost:3000
- 🤖 Agno Backend: http://localhost:8000
- 💚 Health Check: http://localhost:8000/health

**Run Demo:**
```bash
python demo/agno_demo.py --scenario health
```

---

## 🎯 First Steps After Setup

### 1. **Create Your First Chatbot**
1. Open http://localhost:3000
2. Sign up/Login
3. Click "Create New Chatbot"
4. Choose a template (Customer Support recommended)
5. Upload knowledge base documents
6. Test with sample queries

### 2. **Test AI Capabilities**
```bash
# Test reasoning
python demo/agno_demo.py --scenario reasoning

# Test multi-agent teams
python demo/agno_demo.py --scenario teams

# Test memory
python demo/agno_demo.py --scenario memory
```

### 3. **Explore the Dashboard**
- **📊 Analytics**: View chatbot performance
- **💬 Chat Interface**: Test enhanced AI features
- **📁 Knowledge Base**: Upload and manage documents
- **⚙️ Settings**: Configure AI behavior and agents

---

## 🔍 Troubleshooting

### Common Issues & Solutions

#### **❌ "Cannot connect to Agno backend"**
```bash
# Check if backend is running
curl http://localhost:8000/health

# If not running, start it:
cd agno_backend
source venv/bin/activate
python agno_server.py
```

#### **❌ "Module not found" errors**
```bash
# Reinstall Python dependencies
cd agno_backend
pip install --upgrade -r requirements.txt

# Reinstall Node dependencies
npm install
```

#### **❌ "Invalid API key" errors**
```bash
# Check your .env.local file
cat .env.local | grep API_KEY

# Verify keys are valid:
# OpenAI: https://platform.openai.com/api-keys
# Anthropic: https://console.anthropic.com/
```

#### **❌ Database connection issues**
```bash
# Check MongoDB is running
mongosh --eval "db.runCommand('ping')"

# If using Atlas, verify connection string in .env.local
```

#### **❌ Python version issues**
```bash
# Check Python version
python --version  # Should be 3.11+

# If wrong version, create new virtual environment
python3.11 -m venv venv
```

---

## 🐳 Docker Alternative

If you prefer Docker deployment:

```bash
# Build and start all services
docker-compose up -d

# Services will be available at:
# Frontend: http://localhost:3000
# Backend: http://localhost:8000
# MongoDB: localhost:27017
```

---

## 🎮 Quick Demo Scenarios

### **Test 1: Basic Reasoning**
1. Open chat interface
2. Ask: *"I want to start a tech company with $50K. What's my best strategy?"*
3. Watch AI reason through the problem step-by-step

### **Test 2: Multi-Agent Coordination**
1. Ask: *"Book a consultation for tomorrow and check Apple stock price"*
2. See Booking Agent + Finance Agent working together

### **Test 3: Memory & Context**
1. Say: *"My name is John and I'm a software engineer"*
2. In a new conversation: *"What did I tell you about my work?"*
3. See AI remember your context

### **Test 4: Knowledge Base**
1. Upload a document in Dashboard > Knowledge Base
2. Ask questions about the uploaded content
3. Get answers with source attribution

---

## 📚 Next Steps

### **🎯 Immediate Goals**
- [ ] Create and test your first chatbot
- [ ] Upload knowledge base documents
- [ ] Test different AI agent types
- [ ] Explore reasoning capabilities

### **🚀 Advanced Features**
- [ ] Set up multi-agent teams
- [ ] Configure custom reasoning workflows
- [ ] Integrate with external APIs
- [ ] Deploy to production

### **📖 Learn More**
- **Detailed Guide**: [AGNO_INTEGRATION_README.md](../AGNO_INTEGRATION_README.md)
- **API Documentation**: [docs/API.md](API.md)
- **Deployment Guide**: [docs/DEPLOYMENT.md](DEPLOYMENT.md)
- **Troubleshooting**: [docs/TROUBLESHOOTING.md](TROUBLESHOOTING.md)

---

## 🆘 Need Help?

### **💬 Community Support**
- **Discord**: [Join our community](link-to-discord)
- **GitHub Issues**: [Report bugs](link-to-issues)
- **Discussions**: [Ask questions](link-to-discussions)

### **📧 Professional Support**
- **Email**: support@easychat.com
- **Documentation**: Comprehensive guides in `/docs`
- **Video Tutorials**: [YouTube Channel](link-to-youtube)

---

## 🎉 You're Ready!

**Congratulations!** 🎊 Your EasyChat platform with advanced AI capabilities is now running. 

**What you can do now:**
- ✅ Create intelligent chatbots with reasoning
- ✅ Upload knowledge bases for RAG-powered responses
- ✅ Use multi-agent teams for complex tasks
- ✅ Build chatbots that remember user context
- ✅ Scale to production with enterprise features

**Start building amazing AI experiences!** 🚀🤖💫

---

*Need more detailed information? Check out our [complete integration guide](../AGNO_INTEGRATION_README.md).*