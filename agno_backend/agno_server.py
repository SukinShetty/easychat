"""
EasyChat Agno Backend Server
FastAPI server with Agno framework integration for advanced chatbot capabilities
"""

import os
import asyncio
import logging
from datetime import datetime
from typing import Dict, List, Optional, Any
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, Field
import uvicorn
"""Minimal-safe imports and fallbacks so the server boots
even when Agno or custom agents aren't available in dev.
"""
AGNO_AVAILABLE = True
try:
    from agno.agent import Agent
    from agno.workflow import Workflow
    # Optional: these may not be present during early setup
    try:
        from agno.memory import ConversationMemory  # type: ignore
    except Exception:  # pragma: no cover
        ConversationMemory = None  # type: ignore
    try:
        # Common model wrappers (names may vary by agno version)
        from agno.models.openai import OpenAIChat  # type: ignore
    except Exception:  # pragma: no cover
        OpenAIChat = None  # type: ignore
    try:
        from agno.models.anthropic import Claude  # type: ignore
    except Exception:  # pragma: no cover
        Claude = None  # type: ignore
    # Storage backends (optional)
    try:
        from agno.memory import MemoryStorage  # type: ignore
    except Exception:  # pragma: no cover
        MemoryStorage = None  # type: ignore
    try:
        from agno.memory import PostgresStorage  # type: ignore
    except Exception:  # pragma: no cover
        PostgresStorage = None  # type: ignore
except Exception:
    AGNO_AVAILABLE = False
    Agent = object  # type: ignore
    Workflow = object  # type: ignore
    ConversationMemory = None  # type: ignore
    OpenAIChat = None  # type: ignore
    Claude = None  # type: ignore
    MemoryStorage = None  # type: ignore
    PostgresStorage = None  # type: ignore

# Custom agents/tools are optional; import defensively
try:
    from agents import (
        WebSearchAgent,
        FinanceAgent,
        CustomerServiceAgent,
        BookingAgent,
        ReasoningAgent,
        create_agent_team,
    )
except Exception:  # pragma: no cover
    WebSearchAgent = None  # type: ignore
    FinanceAgent = None  # type: ignore
    CustomerServiceAgent = None  # type: ignore
    BookingAgent = None  # type: ignore
    ReasoningAgent = None  # type: ignore
    create_agent_team = None  # type: ignore

try:
    from tools import CustomReasoningTools, ApnaWebTools, KnowledgeBaseTools  # type: ignore
except Exception:  # pragma: no cover
    CustomReasoningTools = ApnaWebTools = KnowledgeBaseTools = None  # type: ignore

# Simple in-memory fallback to keep endpoints working without Agno
class _SimpleMemory:
    def __init__(self):
        self._events = []

    async def add(self, key: str, value: Any, ttl: Optional[int] = None):
        self._events.append({"key": key, "value": value, "ttl": ttl, "ts": datetime.utcnow().isoformat()})

    async def get_recent(self, limit: int = 5):
        return self._events[-limit:]

    async def clear(self):
        self._events.clear()


class _FallbackAgent:
    def __init__(self):
        self.memory = _SimpleMemory()

    async def run(self, message: str, context: Optional[Dict[str, Any]] = None):
        prefix = "EasyChat (dev mode):"
        return f"{prefix} responding to: '{message}'"

    async def run_with_reasoning(self, message: str, context: Optional[Dict[str, Any]] = None, return_reasoning: bool = False):
        response = await self.run(message, context)
        reasoning = [{
            "step": "mock_reasoning",
            "thinking": "Agno backend not configured; returning a placeholder.",
            "timestamp": datetime.utcnow().isoformat(),
        }]
        return {"response": response, "reasoning_steps": reasoning}

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Pydantic models for API requests/responses
class ChatRequest(BaseModel):
    message: str
    chatbot_id: str
    user_id: str
    session_id: Optional[str] = None
    enable_reasoning: bool = True
    use_memory: bool = True
    context: Optional[Dict[str, Any]] = None

class ReasoningRequest(BaseModel):
    query: str
    chatbot_id: str
    user_id: str
    reasoning_type: str = "step_by_step"  # "step_by_step", "chain_of_thought", "problem_solving"
    max_steps: int = 5

class TeamQueryRequest(BaseModel):
    query: str
    chatbot_id: str
    user_id: str
    team_type: str = "general"  # "general", "finance", "booking", "research"
    enable_reasoning: bool = True

class ChatResponse(BaseModel):
    response: str
    reasoning_steps: Optional[List[Dict[str, Any]]] = None
    memory_context: Optional[Dict[str, Any]] = None
    agent_used: Optional[str] = None
    execution_time: float
    metadata: Optional[Dict[str, Any]] = None

class ReasoningResponse(BaseModel):
    reasoning_chain: List[Dict[str, Any]]
    conclusion: str
    confidence: float
    execution_time: float

class TeamResponse(BaseModel):
    result: str
    agent_coordination: List[Dict[str, Any]]
    reasoning_steps: Optional[List[Dict[str, Any]]] = None
    execution_time: float

# Global variables for agents and memory
agents_cache: Dict[str, Any] = {}
memory_storage: Any = None
security = HTTPBearer()

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Initialize and cleanup resources"""
    # Startup
    logger.info("Starting Agno backend server...")
    await initialize_agno_system()
    yield
    # Shutdown
    logger.info("Shutting down Agno backend server...")

app = FastAPI(
    title="EasyChat Agno Backend",
    description="Advanced AI backend with reasoning, memory, and multi-agent capabilities",
    version="1.0.0",
    lifespan=lifespan
)

# CORS middleware for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://your-domain.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

async def initialize_agno_system():
    """Initialize Agno agents, memory, and tools"""
    global memory_storage
    
    try:
        # Initialize memory storage only if available; otherwise use fallback
        if AGNO_AVAILABLE and PostgresStorage and os.getenv("POSTGRES_URL"):
            memory_storage = PostgresStorage(connection_string=os.getenv("POSTGRES_URL"))
        elif AGNO_AVAILABLE and MemoryStorage:
            memory_storage = MemoryStorage()
        else:
            memory_storage = _SimpleMemory()
        
        logger.info("Agno system initialized successfully (AGNO_AVAILABLE=%s)", AGNO_AVAILABLE)
        
    except Exception as e:
        logger.error(f"Failed to initialize Agno system: {e}")
        raise

async def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)) -> str:
    """Verify JWT token from Next.js frontend"""
    # Simple token verification - in production, use proper JWT validation
    if not credentials.token or credentials.token == "invalid":
        raise HTTPException(status_code=401, detail="Invalid token")
    return credentials.token

def get_or_create_agent(chatbot_id: str, agent_type: str = "general") -> Any:
    """Get or create an agent for a specific chatbot"""
    cache_key = f"{chatbot_id}_{agent_type}"
    
    if cache_key not in agents_cache:
        # If Agno stack and custom agents are available, instantiate them
        if AGNO_AVAILABLE and ConversationMemory and (
            CustomerServiceAgent or ReasoningAgent or FinanceAgent or WebSearchAgent or BookingAgent
        ):
            # Choose model based on environment
            model = None
            if Claude and os.getenv("ANTHROPIC_API_KEY"):
                model = Claude(id="claude-3-5-sonnet-20241022", api_key=os.getenv("ANTHROPIC_API_KEY"))
            elif OpenAIChat and os.getenv("OPENAI_API_KEY"):
                model = OpenAIChat(id="gpt-4o", api_key=os.getenv("OPENAI_API_KEY"))

            memory = ConversationMemory(storage=memory_storage, namespace=f"chatbot_{chatbot_id}")

            if agent_type == "reasoning" and ReasoningAgent:
                agent = ReasoningAgent(model=model, memory=memory)
            elif agent_type == "finance" and FinanceAgent:
                agent = FinanceAgent(model=model, memory=memory)
            elif agent_type == "web_search" and WebSearchAgent:
                agent = WebSearchAgent(model=model, memory=memory)
            elif agent_type == "booking" and BookingAgent:
                agent = BookingAgent(model=model, memory=memory)
            elif CustomerServiceAgent:
                agent = CustomerServiceAgent(model=model, memory=memory)
            else:
                agent = _FallbackAgent()
        else:
            # Fallback simple agent for development
            agent = _FallbackAgent()
        
        agents_cache[cache_key] = agent
    
    return agents_cache[cache_key]

@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "timestamp": datetime.utcnow().isoformat(),
        "version": "1.0.0"
    }

@app.post("/chat", response_model=ChatResponse)
async def chat_endpoint(
    request: ChatRequest,
    token: str = Depends(verify_token)
) -> ChatResponse:
    """Main chat endpoint with reasoning and memory"""
    start_time = asyncio.get_event_loop().time()
    
    try:
        # Get appropriate agent
        agent = get_or_create_agent(request.chatbot_id, "general")
        
        # Prepare conversation context
        context = {
            "user_id": request.user_id,
            "chatbot_id": request.chatbot_id,
            "session_id": request.session_id or f"session_{datetime.utcnow().timestamp()}",
            "enable_reasoning": request.enable_reasoning,
            "additional_context": request.context or {}
        }
        
        # Add context to agent memory if needed
        if request.use_memory and request.session_id:
            await agent.memory.add(
                f"user_context_{request.session_id}",
                context,
                ttl=3600  # 1 hour session TTL
            )
        
        # Generate response with reasoning
        if request.enable_reasoning:
            response_data = await agent.run_with_reasoning(
                request.message,
                context=context,
                return_reasoning=True
            )
            
            response_text = response_data.get("response", "")
            reasoning_steps = response_data.get("reasoning_steps", [])
        else:
            response_text = await agent.run(request.message, context=context)
            reasoning_steps = None
        
        # Get memory context if requested
        memory_context = None
        if request.use_memory:
            recent_memories = await agent.memory.get_recent(limit=5)
            memory_context = {
                "recent_interactions": recent_memories,
                "session_id": request.session_id
            }
        
        execution_time = asyncio.get_event_loop().time() - start_time
        
        return ChatResponse(
            response=response_text,
            reasoning_steps=reasoning_steps,
            memory_context=memory_context,
            agent_used="general",
            execution_time=execution_time,
            metadata={
                "chatbot_id": request.chatbot_id,
                "timestamp": datetime.utcnow().isoformat()
            }
        )
        
    except Exception as e:
        logger.error(f"Chat endpoint error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/reason", response_model=ReasoningResponse)
async def reasoning_endpoint(
    request: ReasoningRequest,
    token: str = Depends(verify_token)
) -> ReasoningResponse:
    """Dedicated reasoning endpoint for complex queries"""
    start_time = asyncio.get_event_loop().time()
    
    try:
        # Get reasoning agent
        agent = get_or_create_agent(request.chatbot_id, "reasoning")
        
        # Perform reasoning based on type
        if request.reasoning_type == "chain_of_thought":
            reasoning_result = await agent.chain_of_thought_reasoning(
                request.query,
                max_steps=request.max_steps
            )
        elif request.reasoning_type == "problem_solving":
            reasoning_result = await agent.problem_solving_reasoning(
                request.query,
                max_steps=request.max_steps
            )
        else:
            reasoning_result = await agent.step_by_step_reasoning(
                request.query,
                max_steps=request.max_steps
            )
        
        execution_time = asyncio.get_event_loop().time() - start_time
        
        return ReasoningResponse(
            reasoning_chain=reasoning_result["steps"],
            conclusion=reasoning_result["conclusion"],
            confidence=reasoning_result.get("confidence", 0.8),
            execution_time=execution_time
        )
        
    except Exception as e:
        logger.error(f"Reasoning endpoint error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/team-query", response_model=TeamResponse)
async def team_query_endpoint(
    request: TeamQueryRequest,
    token: str = Depends(verify_token)
) -> TeamResponse:
    """Multi-agent team coordination endpoint"""
    start_time = asyncio.get_event_loop().time()
    
    try:
        # Fallback implementation if Agno/custom teams aren't available
        if not (AGNO_AVAILABLE and create_agent_team):
            execution_time = asyncio.get_event_loop().time() - start_time
            return TeamResponse(
                result=f"EasyChat (dev mode) team response to: '{request.query}'",
                agent_coordination=[{
                    "agent": "fallback_team",
                    "action": "respond",
                    "result": "Agno team not configured; returning placeholder",
                    "timestamp": datetime.utcnow().isoformat(),
                }],
                reasoning_steps=None,
                execution_time=execution_time,
            )

        # Choose model
        if os.getenv("ANTHROPIC_API_KEY"):
            model = Claude(
                id="claude-3-5-sonnet-20241022",
                api_key=os.getenv("ANTHROPIC_API_KEY")
            )
        else:
            model = OpenAIChat(
                id="gpt-4o",
                api_key=os.getenv("OPENAI_API_KEY")
            )
        
        # Create agent team based on request type
        agent_team = create_agent_team(
            team_type=request.team_type,
            chatbot_id=request.chatbot_id,
            model=model,
            memory_storage=memory_storage
        )
        
        # Execute team workflow
        team_result = await agent_team.run(
            request.query,
            enable_reasoning=request.enable_reasoning
        )
        
        execution_time = asyncio.get_event_loop().time() - start_time
        
        return TeamResponse(
            result=team_result["final_result"],
            agent_coordination=team_result["coordination_log"],
            reasoning_steps=team_result.get("reasoning_steps"),
            execution_time=execution_time
        )
        
    except Exception as e:
        logger.error(f"Team query endpoint error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/memory/{chatbot_id}")
async def get_memory(
    chatbot_id: str,
    limit: int = 10,
    token: str = Depends(verify_token)
):
    """Get memory for a specific chatbot"""
    try:
        agent = get_or_create_agent(chatbot_id)
        memories = await agent.memory.get_recent(limit=limit)
        
        return {
            "chatbot_id": chatbot_id,
            "memories": memories,
            "count": len(memories)
        }
        
    except Exception as e:
        logger.error(f"Memory endpoint error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.delete("/memory/{chatbot_id}")
async def clear_memory(
    chatbot_id: str,
    token: str = Depends(verify_token)
):
    """Clear memory for a specific chatbot"""
    try:
        agent = get_or_create_agent(chatbot_id)
        await agent.memory.clear()
        
        return {
            "chatbot_id": chatbot_id,
            "status": "memory_cleared"
        }
        
    except Exception as e:
        logger.error(f"Clear memory endpoint error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/agents/{chatbot_id}/status")
async def get_agent_status(
    chatbot_id: str,
    token: str = Depends(verify_token)
):
    """Get status of agents for a chatbot"""
    try:
        active_agents = [
            key for key in agents_cache.keys() 
            if key.startswith(f"{chatbot_id}_")
        ]
        
        return {
            "chatbot_id": chatbot_id,
            "active_agents": active_agents,
            "total_cached_agents": len(agents_cache),
            "memory_storage_type": type(memory_storage).__name__
        }
        
    except Exception as e:
        logger.error(f"Agent status endpoint error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/agents/{chatbot_id}/refresh")
async def refresh_agents(
    chatbot_id: str,
    token: str = Depends(verify_token)
):
    """Refresh/clear cached agents for a chatbot"""
    try:
        # Remove cached agents for this chatbot
        keys_to_remove = [
            key for key in agents_cache.keys() 
            if key.startswith(f"{chatbot_id}_")
        ]
        
        for key in keys_to_remove:
            del agents_cache[key]
        
        return {
            "chatbot_id": chatbot_id,
            "status": "agents_refreshed",
            "removed_agents": keys_to_remove
        }
        
    except Exception as e:
        logger.error(f"Refresh agents endpoint error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(
        "agno_server:app",
        host="0.0.0.0",
        port=int(os.getenv("PORT", 8000)),
        reload=os.getenv("ENVIRONMENT") == "development",
        log_level="info"
    )
