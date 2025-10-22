# 🧪 EasyChat Testing Scenarios

Quick reference for testing all platform capabilities.

## 🚀 **Quick Health Checks**

### **1. Service Status**
```bash
# Backend health
curl http://localhost:8000/health
# Expected: {"status": "healthy", "timestamp": "...", "version": "1.0.0"}

# Frontend integration
curl http://localhost:3000/api/agno/health  
# Expected: {"status": "healthy", ...}

# Agent status
curl http://localhost:8000/agents/demo_chatbot_123/status
# Expected: {"chatbot_id": "...", "active_agents": [...]}
```

### **2. Demo Script Validation**
```bash
# Full system test
python demo/agno_demo.py --scenario all

# Quick health check
python demo/agno_demo.py --scenario health
```

---

## 🧠 **Advanced Reasoning Tests**

### **Test 1: Business Strategy Planning**
**Query**: *"I have $50,000 to start a tech company. What's my best strategy?"*

**Expected Results**:
- ✅ 5+ reasoning steps shown
- ✅ Each step builds on previous
- ✅ Final comprehensive plan
- ✅ Confidence score > 0.8
- ✅ Response time < 5 seconds

**Test via**:
```bash
# Browser: http://localhost:3000 (chat interface)
# OR
python demo/agno_demo.py --scenario reasoning
```

### **Test 2: Complex Problem Solving**
**Query**: *"My e-commerce conversion rate is 2%. How can I optimize my funnel?"*

**Expected Results**:
- ✅ Problem analysis reasoning
- ✅ Multi-step optimization plan
- ✅ Specific actionable recommendations
- ✅ Risk assessment included

### **Test 3: Chain-of-Thought Analysis**
**Query**: *"Should I expand my business internationally or focus on domestic growth?"*

**Expected Results**:
- ✅ Pros/cons analysis for each option
- ✅ Market considerations
- ✅ Resource requirements assessment
- ✅ Risk/reward evaluation

---

## 👥 **Multi-Agent Team Tests**

### **Test 1: Finance + Booking Coordination**
**Query**: *"Book a financial consultation for tomorrow and check Apple stock price"*

**Expected Results**:
- ✅ Booking Agent: Schedules appointment
- ✅ Finance Agent: Gets real-time stock data
- ✅ Reasoning Agent: Synthesizes response
- ✅ Coordinated final answer with both booking details and stock info

**Test via**:
```bash
# API Test
curl -X POST http://localhost:8000/team-query \
  -H "Content-Type: application/json" \
  -d '{
    "query": "Book financial consultation and check Apple stock",
    "chatbot_id": "demo_chatbot_123",
    "user_id": "demo_user_456",
    "team_type": "finance"
  }'
```

### **Test 2: Research + Analysis Team**
**Query**: *"Research current AI trends and recommend investment opportunities"*

**Expected Results**:
- ✅ Web Search Agent: Gathers current AI trend data
- ✅ Finance Agent: Analyzes investment angles
- ✅ Reasoning Agent: Synthesizes recommendations
- ✅ Source attribution for all claims

### **Test 3: General Team Workflow**
**Query**: *"Help me understand blockchain technology and find local blockchain meetups"*

**Expected Results**:
- ✅ Multi-step information gathering
- ✅ Educational explanation + practical resources
- ✅ Agent coordination visible in response

---

## 💾 **Memory System Tests**

### **Test 1: Session Memory**
**Step 1**: *"My name is John and I'm a software engineer working on React projects"*
**Step 2**: *"What programming languages do I work with?"*

**Expected Results**:
- ✅ Remembers name (John)
- ✅ Remembers profession (software engineer)  
- ✅ Remembers technology (React)
- ✅ Infers JavaScript/TypeScript knowledge

### **Test 2: Cross-Session Memory**
**Session 1**: *"I prefer technical explanations and I'm interested in AI"*
**Session 2** (new browser/session): *"What did I tell you about my preferences?"*

**Expected Results**:
- ✅ Recalls technical preference
- ✅ Recalls AI interest
- ✅ Applies preferences to new responses
- ✅ Asks relevant follow-up questions

### **Test 3: Memory Management**
```bash
# View stored memories
curl http://localhost:8000/memory/demo_chatbot_123?limit=10

# Clear memories
curl -X DELETE http://localhost:8000/memory/demo_chatbot_123
```

---

## 📁 **Knowledge Base Tests**

### **Test 1: Document Upload**
1. **Upload test document** via dashboard
2. **Ask questions** about the uploaded content
3. **Verify source attribution** in responses

**Test Document Ideas**:
- Company policy PDF
- Product documentation
- FAQ document
- Pricing information

### **Test 2: RAG + Reasoning**
**Query**: *"Based on our uploaded pricing document, what's the best package for a startup?"*

**Expected Results**:
- ✅ Searches uploaded documents
- ✅ Reasons through pricing options
- ✅ Considers startup-specific needs
- ✅ Provides recommendations with reasoning

---

## ⚡ **Performance Tests**

### **Test 1: Response Time**
```bash
# Time basic query
time curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Hello", "chatbot_id": "test", "user_id": "test"}'

# Expected: < 2 seconds for simple queries
```

### **Test 2: Reasoning Performance**
```bash
# Time complex reasoning
time python demo/agno_demo.py --scenario reasoning

# Expected: < 5 seconds for reasoning queries
```

### **Test 3: Load Testing**
```bash
# Multiple concurrent requests
for i in {1..10}; do
  curl -X POST http://localhost:8000/chat \
    -H "Content-Type: application/json" \
    -d '{"message": "Test '$i'", "chatbot_id": "test", "user_id": "user'$i'"}' &
done
wait

# Expected: All requests complete successfully
```

---

## 🔧 **Integration Tests**

### **Test 1: Frontend-Backend Integration**
1. **Open chat interface**: http://localhost:3000
2. **Send message** in chat
3. **Verify reasoning display** appears
4. **Check agent indicators** show active agents
5. **Confirm memory context** updates

### **Test 2: API Integration**
```bash
# Test enhanced chatbot query
curl -X POST http://localhost:3000/api/chatbots/query \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "chatbotId": "test_chatbot",
    "query": "Help me with business planning",
    "enableAgno": true
  }'
```

### **Test 3: Error Handling**
```bash
# Test with Agno backend offline
# 1. Stop Agno backend
# 2. Send query via frontend
# 3. Verify graceful fallback to basic response
# 4. Check error logging
```

---

## 🎯 **User Experience Tests**

### **Test 1: Dashboard Functionality**
1. **Create new chatbot**
2. **Upload knowledge base documents**
3. **Configure agent settings**
4. **Test chat interface**
5. **Review analytics dashboard**

### **Test 2: Reasoning Display**
1. **Send complex query**
2. **Expand reasoning steps**
3. **Verify step-by-step thinking**
4. **Check confidence scores**
5. **Review execution time**

### **Test 3: Memory Interface**
1. **Build conversation history**
2. **View memory context panel**
3. **Clear specific memories**
4. **Verify memory persistence**

---

## 🚨 **Error Scenarios**

### **Test 1: Service Failures**
```bash
# Test backend failure recovery
# 1. Stop Agno backend
# 2. Send queries
# 3. Verify frontend handles gracefully
# 4. Restart backend
# 5. Verify automatic recovery
```

### **Test 2: Invalid Queries**
```bash
# Test malformed requests
curl -X POST http://localhost:8000/chat \
  -H "Content-Type: application/json" \
  -d '{"invalid": "request"}'

# Expected: Proper error response with code
```

### **Test 3: Rate Limiting**
```bash
# Send many requests quickly
for i in {1..100}; do
  curl -X POST http://localhost:8000/chat \
    -H "Content-Type: application/json" \
    -d '{"message": "Test", "chatbot_id": "test", "user_id": "test"}' &
done

# Expected: Rate limiting kicks in appropriately
```

---

## 📊 **Success Criteria**

### **✅ Health Checks Pass**
- All service endpoints return 200 OK
- Agent status shows active agents
- Memory system responds correctly

### **✅ Core Features Work**
- Basic chat responses generated
- Reasoning steps display properly
- Multi-agent coordination functions
- Memory persistence verified

### **✅ Performance Targets Met**
- Simple queries: < 2 seconds
- Reasoning queries: < 5 seconds
- Multi-agent queries: < 10 seconds
- No memory leaks or crashes

### **✅ User Experience Smooth**
- Dashboard loads and functions
- Chat interface responsive
- Reasoning display clear
- Error messages helpful

---

## 🔍 **Troubleshooting Common Issues**

### **❌ "Agno backend not responding"**
```bash
# Check if backend is running
ps aux | grep python
netstat -tulpn | grep :8000

# Restart if needed
cd agno_backend
source venv/bin/activate
python agno_server.py
```

### **❌ "Frontend can't connect to backend"**
```bash
# Check AGNO_BACKEND_URL in .env.local
cat .env.local | grep AGNO_BACKEND_URL

# Should be: AGNO_BACKEND_URL=http://localhost:8000
```

### **❌ "Memory not persisting"**
```bash
# Check PostgreSQL connection
echo $POSTGRES_URL

# Verify memory endpoints
curl http://localhost:8000/memory/test_chatbot
```

### **❌ "Reasoning not working"**
```bash
# Check AI API keys
cat .env.local | grep API_KEY

# Test direct API call
curl -X POST http://localhost:8000/reason \
  -H "Content-Type: application/json" \
  -d '{
    "query": "Test reasoning",
    "chatbot_id": "test",
    "user_id": "test"
  }'
```

---

## 🎉 **Validation Checklist**

### **Before Demo/Presentation**
- [ ] All health checks pass
- [ ] Demo script runs successfully
- [ ] Key scenarios tested manually
- [ ] Performance acceptable
- [ ] Error handling works
- [ ] Documentation up to date

### **Before Production Deployment**
- [ ] Load testing completed
- [ ] Security testing passed
- [ ] Backup procedures tested
- [ ] Monitoring configured
- [ ] Rollback plan ready
- [ ] Team training completed

---

*Use these tests to verify your EasyChat + Agno integration is working perfectly!*