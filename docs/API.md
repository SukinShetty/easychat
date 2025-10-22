# 🔌 EasyChat API Documentation

Complete API reference for the EasyChat platform with Agno AI integration.

## 📋 Table of Contents

- [Authentication](#authentication)
- [Core Chatbot APIs](#core-chatbot-apis)
- [Agno AI APIs](#agno-ai-apis)
- [Knowledge Base APIs](#knowledge-base-apis)
- [Analytics APIs](#analytics-apis)
- [Error Handling](#error-handling)
- [Rate Limiting](#rate-limiting)
- [SDKs & Examples](#sdks--examples)

---

## 🔐 Authentication

### **NextAuth.js Sessions**
```typescript
// All API calls require valid session
const session = await getServerSession(authOptions)
if (!session) {
  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
}
```

### **API Key Authentication (Agno Backend)**
```bash
# Include in headers for Agno backend
Authorization: Bearer your-jwt-token
# OR
X-API-Key: your-api-key
```

---

## 🤖 Core Chatbot APIs

### **Create Chatbot**
```http
POST /api/chatbots
Content-Type: application/json

{
  "name": "Customer Support Bot",
  "description": "AI assistant for customer inquiries",
  "model": "gpt-4",
  "temperature": 0.7,
  "instructions": "You are a helpful customer support assistant...",
  "fallbackMessage": "I'm sorry, I couldn't understand that.",
  "isPublic": false
}
```

**Response:**
```json
{
  "id": "chatbot_abc123",
  "name": "Customer Support Bot",
  "status": "pending_upload",
  "namespace": "ns_def456",
  "userId": "user_789",
  "createdAt": "2025-01-03T10:00:00Z"
}
```

### **Query Chatbot (Enhanced with Agno)**
```http
POST /api/chatbots/query
Content-Type: application/json

{
  "chatbotId": "chatbot_abc123",
  "query": "What's your refund policy?",
  "userId": "user_789",
  "sessionId": "session_456",
  "enableAgno": true
}
```

**Response:**
```json
{
  "response": "Our refund policy allows...",
  "enhanced": true,
  "reasoning": [
    {
      "step": "query_analysis",
      "thinking": "User is asking about refund policy...",
      "timestamp": "2025-01-03T10:01:00Z"
    }
  ],
  "metadata": {
    "agentUsed": "customer_service",
    "executionTime": 1.23,
    "memoryContext": {
      "session_id": "session_456",
      "recent_interactions": []
    }
  }
}
```

### **List Chatbots**
```http
GET /api/chatbots
```

**Response:**
```json
{
  "chatbots": [
    {
      "id": "chatbot_abc123",
      "name": "Customer Support Bot",
      "status": "active",
      "lastUpdated": "2025-01-03T09:30:00Z"
    }
  ],
  "total": 1
}
```

### **Update Chatbot**
```http
PUT /api/chatbots/[id]
Content-Type: application/json

{
  "name": "Updated Bot Name",
  "temperature": 0.8,
  "instructions": "Updated instructions..."
}
```

### **Delete Chatbot**
```http
DELETE /api/chatbots/[id]
```

---

## 🧠 Agno AI APIs

### **Health Check**
```http
GET /api/agno/health
```

**Response:**
```json
{
  "status": "healthy",
  "timestamp": "2025-01-03T10:00:00Z",
  "version": "1.0.0"
}
```

### **Enhanced Chat**
```http
POST http://localhost:8000/chat
Content-Type: application/json
Authorization: Bearer your-token

{
  "message": "I need help with a complex technical issue",
  "chatbot_id": "chatbot_abc123",
  "user_id": "user_789",
  "session_id": "session_456",
  "enable_reasoning": true,
  "use_memory": true,
  "context": {
    "customer_tier": "premium",
    "previous_issues": ["login", "billing"]
  }
}
```

**Response:**
```json
{
  "response": "I'll help you with that technical issue...",
  "reasoning_steps": [
    {
      "step": "problem_analysis",
      "thinking": "This appears to be a complex technical issue requiring systematic troubleshooting...",
      "timestamp": "2025-01-03T10:01:00Z"
    },
    {
      "step": "solution_generation",
      "thinking": "Based on the customer's premium tier and previous issues...",
      "timestamp": "2025-01-03T10:01:30Z"
    }
  ],
  "memory_context": {
    "recent_interactions": [
      {
        "type": "issue_report",
        "category": "technical",
        "timestamp": "2025-01-03T09:45:00Z"
      }
    ],
    "session_id": "session_456"
  },
  "agent_used": "customer_service",
  "execution_time": 2.45,
  "metadata": {
    "reasoning_depth": "medium",
    "confidence": 0.87
  }
}
```

### **Advanced Reasoning**
```http
POST http://localhost:8000/reason
Content-Type: application/json
Authorization: Bearer your-token

{
  "query": "How should I optimize my e-commerce conversion funnel?",
  "chatbot_id": "chatbot_abc123",
  "user_id": "user_789",
  "reasoning_type": "step_by_step",
  "max_steps": 5
}
```

**Response:**
```json
{
  "reasoning_chain": [
    {
      "step_number": 1,
      "thought": "E-commerce conversion optimization requires systematic analysis",
      "reasoning": "First, we need to identify the current conversion bottlenecks...",
      "timestamp": "2025-01-03T10:02:00Z"
    },
    {
      "step_number": 2,
      "thought": "Analyze user behavior data",
      "reasoning": "Look at analytics to understand where users drop off...",
      "timestamp": "2025-01-03T10:02:15Z"
    }
  ],
  "conclusion": "To optimize your conversion funnel, focus on these key areas: page load speed, checkout flow simplification, trust signals, and mobile optimization.",
  "confidence": 0.91,
  "execution_time": 3.21
}
```

### **Multi-Agent Team Query**
```http
POST http://localhost:8000/team-query
Content-Type: application/json
Authorization: Bearer your-token

{
  "query": "Book a financial consultation and analyze current market trends",
  "chatbot_id": "chatbot_abc123",
  "user_id": "user_789",
  "team_type": "finance",
  "enable_reasoning": true
}
```

**Response:**
```json
{
  "result": "I've scheduled your financial consultation for tomorrow at 2 PM and analyzed current market trends...",
  "agent_coordination": [
    {
      "agent": "booking",
      "action": "schedule_consultation",
      "result": "Consultation booked for Jan 4, 2025 at 2:00 PM",
      "timestamp": "2025-01-03T10:03:00Z"
    },
    {
      "agent": "finance",
      "action": "market_analysis",
      "result": "Current market showing mixed signals with tech stocks up 2.3%...",
      "timestamp": "2025-01-03T10:03:30Z"
    },
    {
      "agent": "reasoning",
      "action": "synthesis",
      "result": "Combining booking confirmation with market analysis...",
      "timestamp": "2025-01-03T10:04:00Z"
    }
  ],
  "reasoning_steps": [
    {
      "step": "task_decomposition",
      "thinking": "Breaking down the request into booking and analysis components",
      "timestamp": "2025-01-03T10:02:45Z"
    }
  ],
  "execution_time": 4.12
}
```

### **Memory Management**

#### **Get Memory**
```http
GET http://localhost:8000/memory/chatbot_abc123?limit=10
Authorization: Bearer your-token
```

**Response:**
```json
{
  "chatbot_id": "chatbot_abc123",
  "memories": [
    {
      "id": "memory_1",
      "content": "User prefers technical explanations",
      "timestamp": "2025-01-03T09:30:00Z",
      "type": "preference"
    },
    {
      "id": "memory_2", 
      "content": "Previous issue with billing system",
      "timestamp": "2025-01-03T09:15:00Z",
      "type": "issue_history"
    }
  ],
  "count": 2
}
```

#### **Clear Memory**
```http
DELETE http://localhost:8000/memory/chatbot_abc123
Authorization: Bearer your-token
```

### **Agent Management**

#### **Get Agent Status**
```http
GET http://localhost:8000/agents/chatbot_abc123/status
Authorization: Bearer your-token
```

**Response:**
```json
{
  "chatbot_id": "chatbot_abc123",
  "active_agents": [
    "chatbot_abc123_customer_service",
    "chatbot_abc123_reasoning"
  ],
  "total_cached_agents": 5,
  "memory_storage_type": "PostgresStorage"
}
```

#### **Refresh Agents**
```http
POST http://localhost:8000/agents/chatbot_abc123/refresh
Authorization: Bearer your-token
```

---

## 📁 Knowledge Base APIs

### **Upload Documents**
```http
POST /api/chatbots/[id]/upload
Content-Type: multipart/form-data

files: [File, File, ...]
```

**Response:**
```json
{
  "success": true,
  "message": "Knowledge base updated successfully",
  "results": [
    {
      "filename": "company_policy.pdf",
      "chunks": 45,
      "success": true
    },
    {
      "filename": "faq.docx", 
      "chunks": 23,
      "success": true
    }
  ]
}
```

### **List Documents**
```http
GET /api/chatbots/[id]/upload
```

**Response:**
```json
{
  "chatbotId": "chatbot_abc123",
  "documents": [
    {
      "id": "doc_123",
      "filename": "company_policy.pdf",
      "size": 1024000,
      "type": "application/pdf",
      "chunks": 45,
      "uploadedAt": "2025-01-03T09:00:00Z"
    }
  ],
  "totalDocuments": 1
}
```

### **Delete Document**
```http
DELETE /api/chatbots/[id]/upload?documentId=doc_123
```

### **Clear Knowledge Base**
```http
DELETE /api/chatbots/[id]/upload
```

---

## 📊 Analytics APIs

### **Chatbot Analytics**
```http
GET /api/chatbots/[id]/analytics?timeframe=7d
```

**Response:**
```json
{
  "chatbotId": "chatbot_abc123",
  "timeframe": "7d",
  "metrics": {
    "totalQueries": 1250,
    "uniqueUsers": 340,
    "averageResponseTime": 1.8,
    "successRate": 0.94,
    "enhancedQueries": 890,
    "reasoningUsage": 0.71
  },
  "agentUsage": {
    "customer_service": 650,
    "reasoning": 340,
    "finance": 120,
    "booking": 140
  },
  "dailyBreakdown": [
    {
      "date": "2025-01-03",
      "queries": 180,
      "users": 45
    }
  ]
}
```

### **Reasoning Analytics**
```http
GET /api/chatbots/[id]/reasoning-analytics
```

**Response:**
```json
{
  "chatbotId": "chatbot_abc123",
  "reasoningMetrics": {
    "totalReasoningQueries": 890,
    "averageReasoningTime": 2.3,
    "reasoningSuccessRate": 0.87,
    "averageSteps": 3.2,
    "confidenceDistribution": {
      "high": 0.65,
      "medium": 0.28,
      "low": 0.07
    }
  },
  "reasoningTypes": {
    "step_by_step": 450,
    "chain_of_thought": 290,
    "problem_solving": 150
  },
  "topReasoningPatterns": [
    {
      "pattern": "technical_troubleshooting",
      "frequency": 120,
      "successRate": 0.92
    }
  ]
}
```

---

## ⚠️ Error Handling

### **Standard Error Response**
```json
{
  "error": "Error message",
  "details": "Detailed error description",
  "code": "ERROR_CODE",
  "timestamp": "2025-01-03T10:00:00Z"
}
```

### **Common Error Codes**

| Code | Status | Description |
|------|--------|-------------|
| `UNAUTHORIZED` | 401 | Invalid or missing authentication |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `VALIDATION_ERROR` | 400 | Request validation failed |
| `RATE_LIMITED` | 429 | Too many requests |
| `AGNO_UNAVAILABLE` | 503 | Agno backend unavailable |
| `PROCESSING_ERROR` | 500 | Internal processing error |

### **Error Examples**

#### **Chatbot Not Found**
```json
{
  "error": "Chatbot not found or access denied",
  "code": "NOT_FOUND",
  "timestamp": "2025-01-03T10:00:00Z"
}
```

#### **Agno Backend Error**
```json
{
  "error": "Agno API Error: 503 - Service Unavailable",
  "details": "Agno backend is temporarily unavailable",
  "code": "AGNO_UNAVAILABLE",
  "timestamp": "2025-01-03T10:00:00Z"
}
```

#### **Validation Error**
```json
{
  "error": "chatbotId and query are required",
  "code": "VALIDATION_ERROR",
  "details": "Missing required fields in request body",
  "timestamp": "2025-01-03T10:00:00Z"
}
```

---

## 🚦 Rate Limiting

### **Limits by Plan**

| Plan | Requests/minute | Burst Limit | Agno Queries/month |
|------|----------------|-------------|-------------------|
| **Basic** | 60 | 100 | 0 |
| **Professional** | 120 | 200 | 1,000 |
| **Team** | 300 | 500 | 5,000 |
| **Enterprise** | 1000 | 2000 | Unlimited |

### **Rate Limit Headers**
```http
X-RateLimit-Limit: 120
X-RateLimit-Remaining: 115
X-RateLimit-Reset: 1609459200
X-RateLimit-Type: user
```

### **Rate Limit Error Response**
```json
{
  "error": "Rate limit exceeded",
  "code": "RATE_LIMITED",
  "details": "120 requests per minute limit exceeded",
  "retryAfter": 45,
  "timestamp": "2025-01-03T10:00:00Z"
}
```

---

## 🛠️ SDKs & Examples

### **TypeScript/JavaScript SDK**

#### **Installation**
```bash
npm install @easychat/sdk
```

#### **Usage**
```typescript
import { EasyChatClient } from '@easychat/sdk'

const client = new EasyChatClient({
  apiKey: 'your-api-key',
  baseUrl: 'https://api.easychat.com'
})

// Query chatbot with Agno enhancement
const response = await client.chatbots.query({
  chatbotId: 'chatbot_abc123',
  query: 'Help me with my order',
  enableAgno: true,
  enableReasoning: true
})

console.log(response.response)
console.log(response.reasoning)
```

### **Python SDK**

#### **Installation**
```bash
pip install easychat-python
```

#### **Usage**
```python
from easychat import EasyChatClient

client = EasyChatClient(
    api_key='your-api-key',
    base_url='https://api.easychat.com'
)

# Query with reasoning
response = client.chatbots.query(
    chatbot_id='chatbot_abc123',
    query='Analyze my sales data',
    enable_agno=True,
    reasoning_type='step_by_step'
)

print(response.response)
for step in response.reasoning_steps:
    print(f"Step: {step.thinking}")
```

### **cURL Examples**

#### **Basic Query**
```bash
curl -X POST "https://api.easychat.com/api/chatbots/query" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -d '{
    "chatbotId": "chatbot_abc123",
    "query": "What are your business hours?",
    "enableAgno": true
  }'
```

#### **Team Query**
```bash
curl -X POST "http://localhost:8000/team-query" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer your-token" \
  -d '{
    "query": "Book appointment and check pricing",
    "chatbot_id": "chatbot_abc123",
    "user_id": "user_789",
    "team_type": "booking",
    "enable_reasoning": true
  }'
```

#### **Upload Knowledge Base**
```bash
curl -X POST "https://api.easychat.com/api/chatbots/chatbot_abc123/upload" \
  -H "Authorization: Bearer your-token" \
  -F "files=@document1.pdf" \
  -F "files=@document2.docx"
```

---

## 📋 API Changelog

### **Version 2.0** (Current)
- ✅ Agno AI integration endpoints
- ✅ Enhanced reasoning capabilities
- ✅ Multi-agent team coordination
- ✅ Memory management APIs
- ✅ Advanced analytics

### **Version 1.5**
- ✅ Knowledge base upload system
- ✅ Document processing APIs
- ✅ Enhanced vector search

### **Version 1.0**
- ✅ Core chatbot CRUD operations
- ✅ Basic query functionality
- ✅ Authentication system

---

## 🔗 Related Documentation

- **[Quick Start Guide](QUICK_START.md)** - Get started quickly
- **[Agno Integration Guide](../AGNO_INTEGRATION_README.md)** - Detailed AI features
- **[Deployment Guide](DEPLOYMENT.md)** - Production deployment
- **[Troubleshooting](TROUBLESHOOTING.md)** - Common issues and solutions

---

*For the latest API updates, see our [CHANGELOG.md](../CHANGELOG.md)*