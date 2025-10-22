"""
EasyChat Agno Backend Server - Simplified Version
FastAPI server with basic Agno framework integration
"""

import os
import logging
from typing import Dict, List, Optional, Any

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import uvicorn

# Basic agno imports that work with version 1.7.6
from agno.agent import Agent
from agno.memory import AgentMemory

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

class ChatResponse(BaseModel):
    response: str
    chatbot_id: str
    agent_type: str = "general"
    reasoning_steps: Optional[List[str]] = None
    memory_used: bool = False
    timestamp: str

class HealthResponse(BaseModel):
    status: str
    version: str = "1.0.0"
    agno_available: bool = True

# FastAPI app
app = FastAPI(
    title="EasyChat Agno Backend",
    description="Simplified AI backend with basic Agno capabilities",
    version="1.0.0"
)

# CORS middleware for Next.js frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://your-domain.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Simple agent cache
agents_cache = {}

def get_or_create_simple_agent(chatbot_id: str) -> Agent:
    """Get or create a simple agent for a specific chatbot"""
    cache_key = f"simple_{chatbot_id}"
    
    if cache_key not in agents_cache:
        # Create a basic agent
        agent = Agent(name=f"Agent_{chatbot_id}")
        agents_cache[cache_key] = agent
    
    return agents_cache[cache_key]

@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint"""
    return HealthResponse(
        status="healthy",
        version="1.0.0",
        agno_available=True
    )

@app.post("/chat", response_model=ChatResponse)
async def chat_with_agent(request: ChatRequest):
    """Simple chat endpoint with basic agent"""
    try:
        # Get or create agent
        agent = get_or_create_simple_agent(request.chatbot_id)
        
        # For now, return a simple response
        response_text = f"Hello! You said: {request.message}. This is a basic response from agent for chatbot {request.chatbot_id}."
        
        return ChatResponse(
            response=response_text,
            chatbot_id=request.chatbot_id,
            agent_type="simple",
            reasoning_steps=["Received message", "Generated basic response"] if request.enable_reasoning else None,
            memory_used=request.use_memory,
            timestamp=str(AgentMemory.get_current_timestamp() if hasattr(AgentMemory, 'get_current_timestamp') else "2024-01-01T00:00:00Z")
        )
        
    except Exception as e:
        logger.error(f"Chat error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/agents/{chatbot_id}/status")
async def get_agent_status(chatbot_id: str):
    """Get agent status"""
    cache_key = f"simple_{chatbot_id}"
    exists = cache_key in agents_cache
    
    return {
        "chatbot_id": chatbot_id,
        "agent_exists": exists,
        "agent_type": "simple" if exists else None,
        "status": "active" if exists else "not_created"
    }

@app.post("/agents/{chatbot_id}/refresh")
async def refresh_agent(chatbot_id: str):
    """Refresh agent (clear from cache)"""
    cache_key = f"simple_{chatbot_id}"
    if cache_key in agents_cache:
        del agents_cache[cache_key]
    
    return {"message": f"Agent for chatbot {chatbot_id} refreshed"}

if __name__ == "__main__":
    logger.info("Starting EasyChat Agno Backend Server (Simplified)...")
    uvicorn.run(
        "agno_server_simple:app",
        host="0.0.0.0",
        port=8000,
        reload=True
    )