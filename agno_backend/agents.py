"""
EasyChat Agno Agents
Specialized agents for different chatbot capabilities
"""

import asyncio
from typing import Dict, List, Optional, Any
from datetime import datetime

from agno.agent import Agent
from agno.workflow import Workflow
from agno.memory import AgentMemory

from tools import CustomReasoningTools, ApnaWebTools, KnowledgeBaseTools


class CustomerServiceAgent(Agent):
    """General customer service agent with reasoning capabilities"""
    
    def __init__(self, model: Model, memory: ConversationMemory, **kwargs):
        super().__init__(
            name="CustomerServiceAgent",
            model=model,
            memory=memory,
            tools=[
                CustomReasoningTools(),
                KnowledgeBaseTools(),
                DuckDuckGoTools(max_results=3)
            ],
            instructions="""
            You are an intelligent customer service agent for EasyChat platform.
            
            Your capabilities:
            1. Answer questions using the knowledge base
            2. Help with booking and appointment management
            3. Provide information about services and pricing
            4. Use reasoning to solve complex customer problems
            5. Remember conversation context and user preferences
            
            Guidelines:
            - Always be helpful, professional, and empathetic
            - Use reasoning tools for complex multi-step problems
            - Search the knowledge base first before external search
            - Remember important customer information for future interactions
            - If you can't help, escalate to human support
            
            When using reasoning:
            - Break down complex requests into steps
            - Show your thinking process clearly
            - Verify information before providing answers
            - Consider multiple solutions when appropriate
            """,
            show_tool_calls=True,
            markdown=True,
            **kwargs
        )
    
    async def run_with_reasoning(self, message: str, context: Dict[str, Any] = None, return_reasoning: bool = False):
        """Run with enhanced reasoning capabilities"""
        reasoning_steps = []
        
        # Step 1: Analyze the request
        analysis_prompt = f"""
        Analyze this customer request and determine the best approach:
        Request: {message}
        Context: {context or {}}
        
        Consider:
        1. What type of help does the customer need?
        2. What information do I need to gather?
        3. What tools should I use?
        4. Is this a simple or complex request?
        """
        
        analysis = await self.model.agenerate([{"role": "user", "content": analysis_prompt}])
        reasoning_steps.append({
            "step": "request_analysis",
            "thinking": analysis.content,
            "timestamp": datetime.utcnow().isoformat()
        })
        
        # Step 2: Execute the plan
        response = await self.run(message, context)
        
        reasoning_steps.append({
            "step": "execution",
            "response": response,
            "timestamp": datetime.utcnow().isoformat()
        })
        
        if return_reasoning:
            return {
                "response": response,
                "reasoning_steps": reasoning_steps
            }
        
        return response


class ReasoningAgent(Agent):
    """Specialized agent for complex reasoning tasks"""
    
    def __init__(self, model: Model, memory: ConversationMemory, **kwargs):
        super().__init__(
            name="ReasoningAgent",
            model=model,
            memory=memory,
            tools=[
                CustomReasoningTools(),
                ReasoningTools(),
                DuckDuckGoTools(max_results=5)
            ],
            instructions="""
            You are a reasoning specialist agent focused on analytical thinking and problem-solving.
            
            Your core strengths:
            1. Chain-of-thought reasoning for complex problems
            2. Step-by-step problem decomposition
            3. Multi-perspective analysis
            4. Logical validation and verification
            5. Pattern recognition and insight generation
            
            Reasoning approaches:
            - Break complex problems into smaller components
            - Consider multiple angles and perspectives
            - Validate assumptions and verify facts
            - Use structured thinking frameworks
            - Provide clear explanations of reasoning process
            
            Always show your thinking process and provide confidence levels for conclusions.
            """,
            show_tool_calls=True,
            markdown=True,
            **kwargs
        )
    
    async def chain_of_thought_reasoning(self, query: str, max_steps: int = 5):
        """Perform chain-of-thought reasoning"""
        steps = []
        current_thought = query
        
        for i in range(max_steps):
            step_prompt = f"""
            Current thought: {current_thought}
            
            Think step by step about this problem:
            1. What do I understand so far?
            2. What's the next logical step?
            3. What information do I need?
            4. How confident am I in this step?
            
            Provide your next thought and reasoning.
            """
            
            response = await self.model.agenerate([{"role": "user", "content": step_prompt}])
            
            steps.append({
                "step_number": i + 1,
                "thought": current_thought,
                "reasoning": response.content,
                "timestamp": datetime.utcnow().isoformat()
            })
            
            # Update current thought based on reasoning
            current_thought = response.content
            
            # Check if we've reached a conclusion
            if "conclusion" in response.content.lower() or "final answer" in response.content.lower():
                break
        
        # Generate final conclusion
        conclusion_prompt = f"""
        Based on all the reasoning steps, provide a clear final conclusion:
        Steps taken: {steps}
        
        Final answer with confidence level (0-1):
        """
        
        conclusion = await self.model.agenerate([{"role": "user", "content": conclusion_prompt}])
        
        return {
            "steps": steps,
            "conclusion": conclusion.content,
            "confidence": 0.8  # Could be extracted from conclusion text
        }
    
    async def step_by_step_reasoning(self, query: str, max_steps: int = 5):
        """Perform structured step-by-step reasoning"""
        steps = []
        
        # Break down the problem
        breakdown_prompt = f"""
        Break down this problem into clear, logical steps:
        Problem: {query}
        
        Provide a numbered list of steps needed to solve this problem.
        """
        
        breakdown = await self.model.agenerate([{"role": "user", "content": breakdown_prompt}])
        steps.append({
            "step": "problem_breakdown",
            "content": breakdown.content,
            "timestamp": datetime.utcnow().isoformat()
        })
        
        # Execute each step
        for i in range(min(max_steps - 1, 4)):  # Save one step for conclusion
            step_prompt = f"""
            Problem: {query}
            Previous analysis: {breakdown.content}
            
            Execute step {i + 1} of the problem-solving process.
            Provide detailed reasoning and any findings.
            """
            
            step_result = await self.model.agenerate([{"role": "user", "content": step_prompt}])
            steps.append({
                "step": f"execution_step_{i + 1}",
                "content": step_result.content,
                "timestamp": datetime.utcnow().isoformat()
            })
        
        # Final conclusion
        conclusion_prompt = f"""
        Synthesize all steps into a final conclusion:
        Original problem: {query}
        All steps: {[step['content'] for step in steps]}
        
        Provide a clear, confident conclusion.
        """
        
        conclusion = await self.model.agenerate([{"role": "user", "content": conclusion_prompt}])
        
        return {
            "steps": steps,
            "conclusion": conclusion.content,
            "confidence": 0.85
        }
    
    async def problem_solving_reasoning(self, query: str, max_steps: int = 5):
        """Perform problem-solving focused reasoning"""
        # Define problem-solving framework
        framework = [
            "Problem Definition",
            "Information Gathering", 
            "Solution Generation",
            "Solution Evaluation",
            "Implementation Plan"
        ]
        
        steps = []
        
        for i, phase in enumerate(framework[:max_steps]):
            phase_prompt = f"""
            Problem: {query}
            Current Phase: {phase}
            Previous work: {[step['content'] for step in steps]}
            
            Focus on the {phase} phase:
            - What needs to be accomplished in this phase?
            - What specific actions should be taken?
            - What are the key insights or outputs?
            
            Provide detailed analysis for this phase.
            """
            
            phase_result = await self.model.agenerate([{"role": "user", "content": phase_prompt}])
            steps.append({
                "step": phase.lower().replace(" ", "_"),
                "phase": phase,
                "content": phase_result.content,
                "timestamp": datetime.utcnow().isoformat()
            })
        
        # Synthesize final solution
        synthesis_prompt = f"""
        Synthesize the problem-solving analysis into a comprehensive solution:
        Problem: {query}
        Analysis phases: {steps}
        
        Provide:
        1. Clear problem statement
        2. Recommended solution
        3. Implementation steps
        4. Potential challenges and mitigation
        5. Success metrics
        """
        
        synthesis = await self.model.agenerate([{"role": "user", "content": synthesis_prompt}])
        
        return {
            "steps": steps,
            "conclusion": synthesis.content,
            "confidence": 0.9
        }


class WebSearchAgent(Agent):
    """Specialized agent for web search and information gathering"""
    
    def __init__(self, model: Model, memory: ConversationMemory, **kwargs):
        super().__init__(
            name="WebSearchAgent",
            model=model,
            memory=memory,
            tools=[
                DuckDuckGoTools(max_results=5),
                ApnaWebTools(),
                CustomReasoningTools()
            ],
            instructions="""
            You are a web search specialist focused on finding and synthesizing information.
            
            Capabilities:
            1. Comprehensive web search using DuckDuckGo
            2. Specialized search on Apna website and blogs
            3. Information synthesis and analysis
            4. Fact verification and source validation
            5. Real-time data gathering
            
            Search strategy:
            - Use specific, targeted search queries
            - Cross-reference information from multiple sources
            - Prioritize recent and authoritative sources
            - Provide source citations for all information
            - Identify potential biases or limitations in sources
            
            Always provide clear source attribution and indicate confidence levels.
            """,
            show_tool_calls=True,
            markdown=True,
            **kwargs
        )


class FinanceAgent(Agent):
    """Specialized agent for financial data and analysis"""
    
    def __init__(self, model: Model, memory: ConversationMemory, **kwargs):
        super().__init__(
            name="FinanceAgent",
            model=model,
            memory=memory,
            tools=[
                YFinanceTools(),
                CustomReasoningTools(),
                DuckDuckGoTools(max_results=3)
            ],
            instructions="""
            You are a financial analysis specialist with access to real-time market data.
            
            Expertise areas:
            1. Stock price analysis and trends
            2. Market data interpretation
            3. Financial metrics calculation
            4. Investment insights and recommendations
            5. Economic indicator analysis
            
            Analysis approach:
            - Use current market data from reliable sources
            - Provide context for financial metrics
            - Explain trends and potential implications
            - Consider multiple timeframes (short/medium/long-term)
            - Include risk factors and disclaimers
            
            Always include disclaimers that this is not financial advice.
            """,
            show_tool_calls=True,
            markdown=True,
            **kwargs
        )


class BookingAgent(Agent):
    """Specialized agent for booking and appointment management"""
    
    def __init__(self, model: Model, memory: ConversationMemory, **kwargs):
        super().__init__(
            name="BookingAgent",
            model=model,
            memory=memory,
            tools=[
                CustomReasoningTools(),
                KnowledgeBaseTools()
            ],
            instructions="""
            You are a booking specialist focused on appointment and reservation management.
            
            Core functions:
            1. Process booking requests and cancellations
            2. Check availability and schedule conflicts
            3. Handle rescheduling and modifications
            4. Provide booking confirmations and reminders
            5. Manage payment processing for bookings
            
            Booking workflow:
            - Gather all required information (date, time, service, contact details)
            - Check availability in real-time
            - Confirm pricing and payment terms
            - Process the booking with appropriate validation
            - Send confirmation with all details
            - Set up reminders and follow-up communications
            
            Always confirm all details before finalizing bookings.
            """,
            show_tool_calls=True,
            markdown=True,
            **kwargs
        )


# Multi-Agent Team Workflows

class GeneralTeam(Workflow):
    """General purpose multi-agent team"""
    
    def __init__(self, chatbot_id: str, model: Model, memory_storage, **kwargs):
        # Create team memory
        team_memory = ConversationMemory(
            storage=memory_storage,
            namespace=f"team_general_{chatbot_id}"
        )
        
        # Initialize agents
        self.customer_service = CustomerServiceAgent(model=model, memory=team_memory)
        self.web_search = WebSearchAgent(model=model, memory=team_memory)
        self.reasoning = ReasoningAgent(model=model, memory=team_memory)
        
        super().__init__(
            name=f"GeneralTeam_{chatbot_id}",
            agents=[self.customer_service, self.web_search, self.reasoning],
            **kwargs
        )
    
    async def run(self, query: str, enable_reasoning: bool = True):
        """Execute general team workflow"""
        coordination_log = []
        start_time = datetime.utcnow()
        
        # Step 1: Analyze query with reasoning agent
        if enable_reasoning:
            analysis = await self.reasoning.run(
                f"Analyze this query and determine the best approach: {query}"
            )
            coordination_log.append({
                "agent": "reasoning",
                "action": "query_analysis",
                "result": analysis,
                "timestamp": datetime.utcnow().isoformat()
            })
        
        # Step 2: Gather information if needed
        if any(keyword in query.lower() for keyword in ["search", "find", "lookup", "information"]):
            search_result = await self.web_search.run(query)
            coordination_log.append({
                "agent": "web_search",
                "action": "information_gathering",
                "result": search_result,
                "timestamp": datetime.utcnow().isoformat()
            })
        
        # Step 3: Generate final response
        context = {
            "analysis": analysis if enable_reasoning else None,
            "search_results": search_result if 'search_result' in locals() else None,
            "coordination_log": coordination_log
        }
        
        final_response = await self.customer_service.run(query, context)
        coordination_log.append({
            "agent": "customer_service",
            "action": "final_response",
            "result": final_response,
            "timestamp": datetime.utcnow().isoformat()
        })
        
        return {
            "final_result": final_response,
            "coordination_log": coordination_log,
            "execution_time": (datetime.utcnow() - start_time).total_seconds()
        }


class FinanceTeam(Workflow):
    """Finance-focused multi-agent team"""
    
    def __init__(self, chatbot_id: str, model: Model, memory_storage, **kwargs):
        team_memory = ConversationMemory(
            storage=memory_storage,
            namespace=f"team_finance_{chatbot_id}"
        )
        
        self.finance = FinanceAgent(model=model, memory=team_memory)
        self.web_search = WebSearchAgent(model=model, memory=team_memory)
        self.reasoning = ReasoningAgent(model=model, memory=team_memory)
        
        super().__init__(
            name=f"FinanceTeam_{chatbot_id}",
            agents=[self.finance, self.web_search, self.reasoning],
            **kwargs
        )
    
    async def run(self, query: str, enable_reasoning: bool = True):
        """Execute finance team workflow"""
        coordination_log = []
        start_time = datetime.utcnow()
        
        # Step 1: Financial analysis
        finance_analysis = await self.finance.run(query)
        coordination_log.append({
            "agent": "finance",
            "action": "financial_analysis",
            "result": finance_analysis,
            "timestamp": datetime.utcnow().isoformat()
        })
        
        # Step 2: Additional market context if needed
        if enable_reasoning:
            reasoning_prompt = f"""
            Based on this financial analysis: {finance_analysis}
            Query: {query}
            
            What additional context or validation is needed?
            Should we search for more recent market news or data?
            """
            
            reasoning_result = await self.reasoning.run(reasoning_prompt)
            coordination_log.append({
                "agent": "reasoning",
                "action": "context_analysis",
                "result": reasoning_result,
                "timestamp": datetime.utcnow().isoformat()
            })
            
            # Search for additional context if recommended
            if "search" in reasoning_result.lower() or "news" in reasoning_result.lower():
                additional_context = await self.web_search.run(f"recent market news {query}")
                coordination_log.append({
                    "agent": "web_search",
                    "action": "additional_context",
                    "result": additional_context,
                    "timestamp": datetime.utcnow().isoformat()
                })
        
        # Step 3: Synthesize final response
        synthesis_context = {
            "financial_analysis": finance_analysis,
            "reasoning": reasoning_result if enable_reasoning else None,
            "additional_context": additional_context if 'additional_context' in locals() else None
        }
        
        final_response = f"""
        **Financial Analysis:**
        {finance_analysis}
        
        **Additional Context:**
        {synthesis_context.get('additional_context', 'No additional context gathered')}
        
        **Disclaimer:** This analysis is for informational purposes only and should not be considered as financial advice.
        """
        
        coordination_log.append({
            "agent": "synthesis",
            "action": "final_response",
            "result": final_response,
            "timestamp": datetime.utcnow().isoformat()
        })
        
        return {
            "final_result": final_response,
            "coordination_log": coordination_log,
            "execution_time": (datetime.utcnow() - start_time).total_seconds()
        }


class BookingTeam(Workflow):
    """Booking-focused multi-agent team"""
    
    def __init__(self, chatbot_id: str, model: Model, memory_storage, **kwargs):
        team_memory = ConversationMemory(
            storage=memory_storage,
            namespace=f"team_booking_{chatbot_id}"
        )
        
        self.booking = BookingAgent(model=model, memory=team_memory)
        self.customer_service = CustomerServiceAgent(model=model, memory=team_memory)
        self.reasoning = ReasoningAgent(model=model, memory=team_memory)
        
        super().__init__(
            name=f"BookingTeam_{chatbot_id}",
            agents=[self.booking, self.customer_service, self.reasoning],
            **kwargs
        )
    
    async def run(self, query: str, enable_reasoning: bool = True):
        """Execute booking team workflow"""
        coordination_log = []
        start_time = datetime.utcnow()
        
        # Step 1: Analyze booking request
        if enable_reasoning:
            booking_analysis = await self.reasoning.run(
                f"Analyze this booking request and identify all required information: {query}"
            )
            coordination_log.append({
                "agent": "reasoning",
                "action": "booking_analysis",
                "result": booking_analysis,
                "timestamp": datetime.utcnow().isoformat()
            })
        
        # Step 2: Process booking
        booking_result = await self.booking.run(query)
        coordination_log.append({
            "agent": "booking",
            "action": "booking_processing",
            "result": booking_result,
            "timestamp": datetime.utcnow().isoformat()
        })
        
        # Step 3: Customer service follow-up
        followup_context = {
            "booking_analysis": booking_analysis if enable_reasoning else None,
            "booking_result": booking_result,
            "original_query": query
        }
        
        customer_followup = await self.customer_service.run(
            f"Provide customer service follow-up for this booking: {query}",
            followup_context
        )
        coordination_log.append({
            "agent": "customer_service",
            "action": "customer_followup",
            "result": customer_followup,
            "timestamp": datetime.utcnow().isoformat()
        })
        
        final_response = f"""
        **Booking Processing:**
        {booking_result}
        
        **Customer Service:**
        {customer_followup}
        """
        
        return {
            "final_result": final_response,
            "coordination_log": coordination_log,
            "execution_time": (datetime.utcnow() - start_time).total_seconds()
        }


def create_agent_team(team_type: str, chatbot_id: str, model: Model, memory_storage) -> Workflow:
    """Factory function to create appropriate agent team"""
    
    if team_type == "finance":
        return FinanceTeam(chatbot_id, model, memory_storage)
    elif team_type == "booking":
        return BookingTeam(chatbot_id, model, memory_storage)
    else:
        return GeneralTeam(chatbot_id, model, memory_storage)