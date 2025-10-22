#!/usr/bin/env python3
"""
EasyChat Agno Demo Script
Demonstrates reasoning, memory, and multi-agent capabilities
"""

import asyncio
import json
import time
from datetime import datetime
from typing import Dict, Any

import aiohttp
import argparse


class EasyChatAgnoDemo:
    def __init__(self, base_url: str = "http://localhost:8000", api_key: str = None):
        self.base_url = base_url.rstrip('/')
        self.api_key = api_key
        self.session = None
        self.demo_chatbot_id = "demo_chatbot_123"
        self.demo_user_id = "demo_user_456"
        
    async def setup_session(self):
        """Setup HTTP session with authentication"""
        headers = {"Content-Type": "application/json"}
        if self.api_key:
            headers["Authorization"] = f"Bearer {self.api_key}"
        
        self.session = aiohttp.ClientSession(headers=headers)
    
    async def cleanup(self):
        """Cleanup resources"""
        if self.session:
            await self.session.close()
    
    async def make_request(self, endpoint: str, data: Dict[str, Any] = None) -> Dict[str, Any]:
        """Make HTTP request to Agno backend"""
        url = f"{self.base_url}{endpoint}"
        
        try:
            if data:
                async with self.session.post(url, json=data) as response:
                    response.raise_for_status()
                    return await response.json()
            else:
                async with self.session.get(url) as response:
                    response.raise_for_status()
                    return await response.json()
        except Exception as e:
            print(f"❌ Request failed: {e}")
            return {"error": str(e)}
    
    def print_separator(self, title: str):
        """Print formatted section separator"""
        print("\n" + "="*60)
        print(f"🚀 {title}")
        print("="*60)
    
    def print_response(self, response: Dict[str, Any], show_metadata: bool = True):
        """Print formatted response"""
        if "error" in response:
            print(f"❌ Error: {response['error']}")
            return
            
        print(f"💬 Response: {response.get('response', response.get('result', 'No response'))}")
        
        if show_metadata:
            # Show reasoning steps
            if "reasoning_steps" in response or "reasoningSteps" in response:
                reasoning = response.get("reasoning_steps", response.get("reasoningSteps", []))
                if reasoning:
                    print("\n🧠 Reasoning Process:")
                    for i, step in enumerate(reasoning, 1):
                        print(f"   {i}. {step.get('step', step.get('thinking', 'Step'))}")
                        if 'thinking' in step:
                            print(f"      💭 {step['thinking'][:100]}...")
            
            # Show reasoning chain
            if "reasoning_chain" in response or "reasoningChain" in response:
                chain = response.get("reasoning_chain", response.get("reasoningChain", []))
                if chain:
                    print("\n🔗 Reasoning Chain:")
                    for step in chain:
                        print(f"   {step.get('step_number', '?')}. {step.get('thought', 'No thought')[:80]}...")
            
            # Show agent coordination
            if "agent_coordination" in response or "agentCoordination" in response:
                coordination = response.get("agent_coordination", response.get("agentCoordination", []))
                if coordination:
                    print("\n👥 Agent Coordination:")
                    for action in coordination:
                        print(f"   🤖 {action.get('agent', 'Unknown')}: {action.get('action', 'Unknown action')}")
            
            # Show execution time
            if "execution_time" in response or "executionTime" in response:
                exec_time = response.get("execution_time", response.get("executionTime", 0))
                print(f"\n⏱️  Execution Time: {exec_time:.2f}s")
            
            # Show confidence
            if "confidence" in response:
                confidence = response.get("confidence", 0)
                print(f"🎯 Confidence: {confidence:.2%}")
    
    async def demo_health_check(self):
        """Demo: Health check"""
        self.print_separator("Health Check")
        response = await self.make_request("/health")
        print(f"✅ Agno Backend Status: {response.get('status', 'unknown')}")
        print(f"📅 Timestamp: {response.get('timestamp', 'unknown')}")
        print(f"🏷️  Version: {response.get('version', 'unknown')}")
    
    async def demo_basic_chat(self):
        """Demo: Basic chat with reasoning"""
        self.print_separator("Basic Chat with Reasoning")
        
        queries = [
            "What is machine learning and how does it work?",
            "Help me understand the difference between AI, ML, and deep learning",
            "How can I start learning Python for data science?"
        ]
        
        for query in queries:
            print(f"\n🗣️  User: {query}")
            
            response = await self.make_request("/chat", {
                "message": query,
                "chatbot_id": self.demo_chatbot_id,
                "user_id": self.demo_user_id,
                "enable_reasoning": True,
                "use_memory": True
            })
            
            self.print_response(response)
            await asyncio.sleep(1)
    
    async def demo_advanced_reasoning(self):
        """Demo: Advanced reasoning capabilities"""
        self.print_separator("Advanced Reasoning")
        
        complex_problems = [
            {
                "query": "I want to start a tech company. What are the key steps I should consider from idea to launch?",
                "reasoning_type": "step_by_step"
            },
            {
                "query": "Compare the pros and cons of different programming languages for building a web application",
                "reasoning_type": "chain_of_thought"
            },
            {
                "query": "I have a limited budget of $10,000 to start an online business. What's the best approach?",
                "reasoning_type": "problem_solving"
            }
        ]
        
        for problem in complex_problems:
            print(f"\n🧩 Problem ({problem['reasoning_type']}): {problem['query']}")
            
            response = await self.make_request("/reason", {
                "query": problem["query"],
                "chatbot_id": self.demo_chatbot_id,
                "user_id": self.demo_user_id,
                "reasoning_type": problem["reasoning_type"],
                "max_steps": 5
            })
            
            self.print_response(response)
            await asyncio.sleep(2)
    
    async def demo_multi_agent_teams(self):
        """Demo: Multi-agent team coordination"""
        self.print_separator("Multi-Agent Teams")
        
        team_scenarios = [
            {
                "query": "I need to book a consultation and check the current market trends for tech stocks",
                "team_type": "general",
                "description": "General team handling mixed requests"
            },
            {
                "query": "What's the current price of Apple stock and should I invest now?",
                "team_type": "finance",
                "description": "Finance team for market analysis"
            },
            {
                "query": "Schedule a meeting for tomorrow at 3 PM and send a calendar invite",
                "team_type": "booking",
                "description": "Booking team for appointment management"
            },
            {
                "query": "Research the latest trends in artificial intelligence and find investment opportunities",
                "team_type": "research",
                "description": "Research team for information gathering"
            }
        ]
        
        for scenario in team_scenarios:
            print(f"\n👥 Team Scenario ({scenario['team_type']}): {scenario['description']}")
            print(f"🗣️  Query: {scenario['query']}")
            
            response = await self.make_request("/team-query", {
                "query": scenario["query"],
                "chatbot_id": self.demo_chatbot_id,
                "user_id": self.demo_user_id,
                "team_type": scenario["team_type"],
                "enable_reasoning": True
            })
            
            self.print_response(response)
            await asyncio.sleep(2)
    
    async def demo_memory_management(self):
        """Demo: Memory and context management"""
        self.print_separator("Memory Management")
        
        # First, have a conversation to build memory
        print("📝 Building conversation memory...")
        
        memory_building_queries = [
            "My name is John and I'm a software engineer",
            "I'm working on a React project for my company",
            "I prefer TypeScript over JavaScript",
            "I'm interested in learning about AI and machine learning"
        ]
        
        session_id = f"demo_session_{int(time.time())}"
        
        for query in memory_building_queries:
            await self.make_request("/chat", {
                "message": query,
                "chatbot_id": self.demo_chatbot_id,
                "user_id": self.demo_user_id,
                "session_id": session_id,
                "use_memory": True
            })
        
        # Now test memory recall
        print("\n🧠 Testing memory recall...")
        
        memory_test_query = "What did I tell you about my work and preferences?"
        print(f"🗣️  User: {memory_test_query}")
        
        response = await self.make_request("/chat", {
            "message": memory_test_query,
            "chatbot_id": self.demo_chatbot_id,
            "user_id": self.demo_user_id,
            "session_id": session_id,
            "use_memory": True
        })
        
        self.print_response(response)
        
        # Check memory contents
        print("\n📚 Memory contents:")
        memory_response = await self.make_request(f"/memory/{self.demo_chatbot_id}?limit=5")
        
        if "memories" in memory_response:
            for i, memory in enumerate(memory_response["memories"], 1):
                print(f"   {i}. {str(memory)[:100]}...")
        else:
            print("   No memories found")
    
    async def demo_agent_status(self):
        """Demo: Agent status and management"""
        self.print_separator("Agent Status & Management")
        
        # Get agent status
        print("📊 Checking agent status...")
        status_response = await self.make_request(f"/agents/{self.demo_chatbot_id}/status")
        
        if "error" not in status_response:
            print(f"🤖 Active Agents: {status_response.get('active_agents', [])}")
            print(f"📈 Total Cached Agents: {status_response.get('total_cached_agents', 0)}")
            print(f"💾 Memory Storage: {status_response.get('memory_storage_type', 'unknown')}")
        
        # Refresh agents
        print("\n🔄 Refreshing agents...")
        refresh_response = await self.make_request(f"/agents/{self.demo_chatbot_id}/refresh", {})
        
        if "error" not in refresh_response:
            print(f"✅ Status: {refresh_response.get('status', 'unknown')}")
            print(f"🗑️  Removed: {refresh_response.get('removed_agents', [])}")
    
    async def demo_performance_test(self):
        """Demo: Performance and response time testing"""
        self.print_separator("Performance Testing")
        
        test_queries = [
            "What is Python?",
            "Explain quantum computing in simple terms",
            "How do neural networks work?",
            "What are the benefits of cloud computing?",
            "Compare different database types"
        ]
        
        print("⏱️  Testing response times...")
        
        total_time = 0
        successful_requests = 0
        
        for i, query in enumerate(test_queries, 1):
            start_time = time.time()
            
            response = await self.make_request("/chat", {
                "message": query,
                "chatbot_id": self.demo_chatbot_id,
                "user_id": self.demo_user_id,
                "enable_reasoning": True
            })
            
            end_time = time.time()
            request_time = end_time - start_time
            
            if "error" not in response:
                successful_requests += 1
                total_time += request_time
                print(f"   Query {i}: {request_time:.2f}s ✅")
            else:
                print(f"   Query {i}: Failed ❌")
        
        if successful_requests > 0:
            avg_time = total_time / successful_requests
            print(f"\n📊 Performance Summary:")
            print(f"   Successful Requests: {successful_requests}/{len(test_queries)}")
            print(f"   Average Response Time: {avg_time:.2f}s")
            print(f"   Total Time: {total_time:.2f}s")
    
    async def run_full_demo(self):
        """Run the complete demo"""
        print("🚀 Starting EasyChat Agno Demo")
        print(f"🔗 Backend URL: {self.base_url}")
        print(f"📝 Chatbot ID: {self.demo_chatbot_id}")
        print(f"👤 User ID: {self.demo_user_id}")
        
        await self.setup_session()
        
        try:
            await self.demo_health_check()
            await self.demo_basic_chat()
            await self.demo_advanced_reasoning()
            await self.demo_multi_agent_teams()
            await self.demo_memory_management()
            await self.demo_agent_status()
            await self.demo_performance_test()
            
            self.print_separator("Demo Complete! 🎉")
            print("✅ All demo scenarios completed successfully")
            print("💡 Try running individual scenarios with specific flags")
            
        except Exception as e:
            print(f"❌ Demo failed: {e}")
        finally:
            await self.cleanup()


async def main():
    parser = argparse.ArgumentParser(description="EasyChat Agno Demo")
    parser.add_argument("--url", default="http://localhost:8000", help="Agno backend URL")
    parser.add_argument("--api-key", help="API key for authentication")
    parser.add_argument("--scenario", choices=[
        "all", "health", "chat", "reasoning", "teams", "memory", "status", "performance"
    ], default="all", help="Specific scenario to run")
    
    args = parser.parse_args()
    
    demo = EasyChatAgnoDemo(args.url, args.api_key)
    
    if args.scenario == "all":
        await demo.run_full_demo()
    else:
        await demo.setup_session()
        try:
            if args.scenario == "health":
                await demo.demo_health_check()
            elif args.scenario == "chat":
                await demo.demo_basic_chat()
            elif args.scenario == "reasoning":
                await demo.demo_advanced_reasoning()
            elif args.scenario == "teams":
                await demo.demo_multi_agent_teams()
            elif args.scenario == "memory":
                await demo.demo_memory_management()
            elif args.scenario == "status":
                await demo.demo_agent_status()
            elif args.scenario == "performance":
                await demo.demo_performance_test()
        finally:
            await demo.cleanup()


if __name__ == "__main__":
    asyncio.run(main())