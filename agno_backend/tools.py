"""
EasyChat Agno Custom Tools
Specialized tools for enhanced chatbot capabilities
"""

import json
import asyncio
import aiohttp
from typing import Dict, List, Optional, Any
from datetime import datetime

from agno.tools.base import Tool
from agno.tools.reasoning import ReasoningTools as BaseReasoningTools


class CustomReasoningTools(BaseReasoningTools):
    """Enhanced reasoning tools with EasyChat-specific capabilities"""
    
    def __init__(self):
        super().__init__()
        self.name = "CustomReasoningTools"
        self.description = "Advanced reasoning tools for complex problem solving and analysis"
    
    def analyze_customer_intent(self, message: str, context: Dict[str, Any] = None) -> Dict[str, Any]:
        """Analyze customer intent from message"""
        intent_analysis = {
            "message": message,
            "context": context or {},
            "timestamp": datetime.utcnow().isoformat()
        }
        
        # Intent categories
        intents = {
            "booking": ["book", "schedule", "appointment", "reserve", "meeting"],
            "support": ["help", "problem", "issue", "trouble", "support"],
            "information": ["what", "how", "when", "where", "why", "explain"],
            "cancellation": ["cancel", "remove", "delete", "stop"],
            "pricing": ["price", "cost", "fee", "charge", "billing"],
            "complaint": ["complain", "dissatisfied", "unhappy", "wrong"]
        }
        
        # Detect intents
        detected_intents = []
        message_lower = message.lower()
        
        for intent, keywords in intents.items():
            if any(keyword in message_lower for keyword in keywords):
                confidence = sum(1 for keyword in keywords if keyword in message_lower) / len(keywords)
                detected_intents.append({
                    "intent": intent,
                    "confidence": confidence,
                    "matching_keywords": [kw for kw in keywords if kw in message_lower]
                })
        
        # Sort by confidence
        detected_intents.sort(key=lambda x: x["confidence"], reverse=True)
        
        intent_analysis.update({
            "detected_intents": detected_intents,
            "primary_intent": detected_intents[0] if detected_intents else None,
            "urgency_indicators": self._detect_urgency(message),
            "sentiment": self._detect_sentiment(message)
        })
        
        return intent_analysis
    
    def _detect_urgency(self, message: str) -> Dict[str, Any]:
        """Detect urgency indicators in message"""
        urgent_keywords = ["urgent", "immediately", "asap", "emergency", "critical", "now"]
        message_lower = message.lower()
        
        urgent_matches = [kw for kw in urgent_keywords if kw in message_lower]
        
        return {
            "is_urgent": len(urgent_matches) > 0,
            "urgency_level": min(len(urgent_matches) * 0.3, 1.0),
            "indicators": urgent_matches
        }
    
    def _detect_sentiment(self, message: str) -> Dict[str, Any]:
        """Basic sentiment analysis"""
        positive_words = ["good", "great", "excellent", "happy", "satisfied", "love", "thank"]
        negative_words = ["bad", "terrible", "awful", "angry", "frustrated", "hate", "disappointed"]
        
        message_lower = message.lower()
        positive_count = sum(1 for word in positive_words if word in message_lower)
        negative_count = sum(1 for word in negative_words if word in message_lower)
        
        if positive_count > negative_count:
            sentiment = "positive"
            score = min(positive_count * 0.2, 1.0)
        elif negative_count > positive_count:
            sentiment = "negative"
            score = -min(negative_count * 0.2, 1.0)
        else:
            sentiment = "neutral"
            score = 0.0
        
        return {
            "sentiment": sentiment,
            "score": score,
            "positive_indicators": positive_count,
            "negative_indicators": negative_count
        }
    
    def create_reasoning_chain(self, problem: str, steps: List[str]) -> Dict[str, Any]:
        """Create a structured reasoning chain"""
        chain = {
            "problem": problem,
            "timestamp": datetime.utcnow().isoformat(),
            "reasoning_steps": []
        }
        
        for i, step in enumerate(steps):
            chain["reasoning_steps"].append({
                "step_number": i + 1,
                "description": step,
                "timestamp": datetime.utcnow().isoformat(),
                "dependencies": [],  # Could be enhanced to track step dependencies
                "confidence": 0.8,  # Default confidence
                "verification_needed": False
            })
        
        return chain
    
    def validate_reasoning(self, reasoning_chain: Dict[str, Any]) -> Dict[str, Any]:
        """Validate a reasoning chain for logical consistency"""
        validation = {
            "is_valid": True,
            "confidence": 1.0,
            "issues": [],
            "suggestions": []
        }
        
        steps = reasoning_chain.get("reasoning_steps", [])
        
        # Check for logical gaps
        if len(steps) < 2:
            validation["issues"].append("Reasoning chain too short for complex problem")
            validation["confidence"] *= 0.7
        
        # Check for circular reasoning
        step_descriptions = [step.get("description", "").lower() for step in steps]
        for i, desc in enumerate(step_descriptions):
            for j, other_desc in enumerate(step_descriptions):
                if i != j and desc and other_desc and desc in other_desc:
                    validation["issues"].append(f"Potential circular reasoning between steps {i+1} and {j+1}")
                    validation["confidence"] *= 0.8
        
        # Check step confidence levels
        low_confidence_steps = [
            step for step in steps 
            if step.get("confidence", 1.0) < 0.6
        ]
        
        if low_confidence_steps:
            validation["issues"].append(f"{len(low_confidence_steps)} steps have low confidence")
            validation["suggestions"].append("Consider gathering more information for low-confidence steps")
        
        validation["is_valid"] = len(validation["issues"]) == 0
        
        return validation


class ApnaWebTools(Tool):
    """Specialized tools for Apna website and blog content"""
    
    def __init__(self):
        super().__init__()
        self.name = "ApnaWebTools"
        self.description = "Tools for searching and extracting information from Apna employer platform"
        self.base_url = "https://employer.apna.co"
        self.blog_url = "https://employer.apna.co/blog"
    
    async def search_apna_content(self, query: str, content_type: str = "all") -> Dict[str, Any]:
        """Search Apna content for relevant information"""
        try:
            results = {
                "query": query,
                "content_type": content_type,
                "timestamp": datetime.utcnow().isoformat(),
                "results": []
            }
            
            # Simulate API call - in production, implement actual web scraping
            async with aiohttp.ClientSession() as session:
                search_urls = []
                
                if content_type in ["all", "general"]:
                    search_urls.append(f"{self.base_url}/search?q={query}")
                
                if content_type in ["all", "blog"]:
                    search_urls.append(f"{self.blog_url}/search?q={query}")
                
                for url in search_urls:
                    try:
                        async with session.get(url, timeout=10) as response:
                            if response.status == 200:
                                # In production, parse HTML content
                                results["results"].append({
                                    "url": url,
                                    "title": f"Apna Content: {query}",
                                    "snippet": f"Content related to {query} from Apna platform",
                                    "relevance": 0.8,
                                    "content_type": "apna_content"
                                })
                    except asyncio.TimeoutError:
                        continue
            
            return results
            
        except Exception as e:
            return {
                "error": str(e),
                "query": query,
                "timestamp": datetime.utcnow().isoformat()
            }
    
    async def get_apna_services(self) -> Dict[str, Any]:
        """Get information about Apna services"""
        # Mock data - replace with actual API integration
        services = {
            "timestamp": datetime.utcnow().isoformat(),
            "services": [
                {
                    "name": "Job Posting",
                    "description": "Post jobs and find qualified candidates",
                    "category": "recruitment",
                    "pricing": "starts_at_499"
                },
                {
                    "name": "Candidate Screening",
                    "description": "AI-powered candidate screening and matching",
                    "category": "screening",
                    "pricing": "custom"
                },
                {
                    "name": "Employer Branding",
                    "description": "Build and promote your employer brand",
                    "category": "branding",
                    "pricing": "starts_at_1999"
                }
            ]
        }
        
        return services
    
    async def get_pricing_info(self, service: str = None) -> Dict[str, Any]:
        """Get pricing information for Apna services"""
        pricing = {
            "timestamp": datetime.utcnow().isoformat(),
            "currency": "INR",
            "pricing_plans": []
        }
        
        if not service or service.lower() == "all":
            pricing["pricing_plans"] = [
                {
                    "plan": "Basic Job Posting",
                    "price": 499,
                    "duration": "30 days",
                    "features": ["Single job posting", "Basic candidate filtering", "Email support"]
                },
                {
                    "plan": "Premium Recruitment",
                    "price": 1999,
                    "duration": "30 days", 
                    "features": ["Multiple job postings", "Advanced screening", "Priority support", "Analytics"]
                },
                {
                    "plan": "Enterprise Solution",
                    "price": "Custom",
                    "duration": "Custom",
                    "features": ["Unlimited postings", "Dedicated account manager", "Custom integrations", "SLA"]
                }
            ]
        else:
            # Filter by specific service
            for plan in pricing["pricing_plans"]:
                if service.lower() in plan["plan"].lower():
                    pricing["pricing_plans"] = [plan]
                    break
        
        return pricing


class KnowledgeBaseTools(Tool):
    """Tools for interacting with EasyChat knowledge base"""
    
    def __init__(self):
        super().__init__()
        self.name = "KnowledgeBaseTools"
        self.description = "Tools for searching and retrieving information from chatbot knowledge base"
    
    async def search_knowledge_base(self, chatbot_id: str, query: str, limit: int = 5) -> Dict[str, Any]:
        """Search the knowledge base for relevant information"""
        try:
            # Mock search - integrate with actual vector search
            search_results = {
                "query": query,
                "chatbot_id": chatbot_id,
                "limit": limit,
                "timestamp": datetime.utcnow().isoformat(),
                "results": []
            }
            
            # Simulate vector search results
            mock_results = [
                {
                    "content": f"Knowledge base content related to: {query}",
                    "title": f"Document about {query}",
                    "relevance_score": 0.85,
                    "document_id": f"doc_{i}",
                    "chunk_id": f"chunk_{i}"
                }
                for i in range(min(limit, 3))
            ]
            
            search_results["results"] = mock_results
            search_results["total_results"] = len(mock_results)
            
            return search_results
            
        except Exception as e:
            return {
                "error": str(e),
                "query": query,
                "chatbot_id": chatbot_id,
                "timestamp": datetime.utcnow().isoformat()
            }
    
    async def get_document_content(self, document_id: str) -> Dict[str, Any]:
        """Retrieve full content of a specific document"""
        try:
            # Mock document retrieval
            document = {
                "document_id": document_id,
                "title": f"Document {document_id}",
                "content": f"Full content of document {document_id}",
                "metadata": {
                    "type": "text",
                    "size": 1024,
                    "created_at": datetime.utcnow().isoformat(),
                    "tags": ["knowledge", "base", "content"]
                },
                "timestamp": datetime.utcnow().isoformat()
            }
            
            return document
            
        except Exception as e:
            return {
                "error": str(e),
                "document_id": document_id,
                "timestamp": datetime.utcnow().isoformat()
            }
    
    def extract_key_information(self, content: str, information_type: str = "general") -> Dict[str, Any]:
        """Extract key information from content based on type"""
        extraction = {
            "content_length": len(content),
            "information_type": information_type,
            "timestamp": datetime.utcnow().isoformat(),
            "extracted_info": {}
        }
        
        if information_type == "contact":
            # Extract contact information
            import re
            emails = re.findall(r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b', content)
            phones = re.findall(r'\b\d{10,12}\b', content)
            
            extraction["extracted_info"] = {
                "emails": emails,
                "phone_numbers": phones
            }
            
        elif information_type == "pricing":
            # Extract pricing information
            import re
            prices = re.findall(r'[\$₹]\d+(?:,\d{3})*(?:\.\d{2})?', content)
            
            extraction["extracted_info"] = {
                "prices": prices,
                "price_mentions": len(prices)
            }
            
        elif information_type == "dates":
            # Extract date information
            import re
            dates = re.findall(r'\b\d{1,2}[/-]\d{1,2}[/-]\d{2,4}\b', content)
            
            extraction["extracted_info"] = {
                "dates": dates,
                "date_mentions": len(dates)
            }
        
        else:
            # General key phrases
            words = content.lower().split()
            word_freq = {}
            for word in words:
                if len(word) > 4:  # Focus on meaningful words
                    word_freq[word] = word_freq.get(word, 0) + 1
            
            # Get top keywords
            top_keywords = sorted(word_freq.items(), key=lambda x: x[1], reverse=True)[:10]
            
            extraction["extracted_info"] = {
                "total_words": len(words),
                "unique_words": len(word_freq),
                "top_keywords": [{"word": word, "frequency": freq} for word, freq in top_keywords]
            }
        
        return extraction


class EnhancedWebSearchTools(Tool):
    """Enhanced web search tools with result processing"""
    
    def __init__(self):
        super().__init__()
        self.name = "EnhancedWebSearchTools"
        self.description = "Advanced web search with result processing and analysis"
    
    async def search_and_analyze(self, query: str, max_results: int = 5) -> Dict[str, Any]:
        """Search web and analyze results for relevance and quality"""
        try:
            # This would integrate with actual DuckDuckGo API
            search_results = {
                "query": query,
                "max_results": max_results,
                "timestamp": datetime.utcnow().isoformat(),
                "results": [],
                "analysis": {}
            }
            
            # Mock search results
            mock_results = [
                {
                    "title": f"Result {i+1} for {query}",
                    "url": f"https://example{i+1}.com",
                    "snippet": f"This is relevant information about {query} from source {i+1}",
                    "relevance_score": 0.9 - (i * 0.1),
                    "source_quality": "high" if i < 2 else "medium",
                    "recency": "recent" if i == 0 else "older"
                }
                for i in range(min(max_results, 5))
            ]
            
            search_results["results"] = mock_results
            
            # Analyze results
            high_quality_count = sum(1 for r in mock_results if r["source_quality"] == "high")
            avg_relevance = sum(r["relevance_score"] for r in mock_results) / len(mock_results)
            
            search_results["analysis"] = {
                "total_results": len(mock_results),
                "high_quality_sources": high_quality_count,
                "average_relevance": avg_relevance,
                "recommendation": "Good mix of relevant sources" if avg_relevance > 0.7 else "Consider refining search query"
            }
            
            return search_results
            
        except Exception as e:
            return {
                "error": str(e),
                "query": query,
                "timestamp": datetime.utcnow().isoformat()
            }
    
    def synthesize_information(self, search_results: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Synthesize information from multiple search results"""
        synthesis = {
            "total_sources": len(search_results),
            "timestamp": datetime.utcnow().isoformat(),
            "key_themes": [],
            "conflicting_information": [],
            "confidence_level": 0.0,
            "synthesized_content": ""
        }
        
        if not search_results:
            return synthesis
        
        # Extract common themes
        all_text = " ".join([result.get("snippet", "") for result in search_results])
        words = all_text.lower().split()
        word_freq = {}
        
        for word in words:
            if len(word) > 4:
                word_freq[word] = word_freq.get(word, 0) + 1
        
        # Get top themes
        top_themes = sorted(word_freq.items(), key=lambda x: x[1], reverse=True)[:5]
        synthesis["key_themes"] = [{"theme": theme, "frequency": freq} for theme, freq in top_themes]
        
        # Calculate confidence based on source quality and agreement
        high_quality_sources = sum(1 for r in search_results if r.get("source_quality") == "high")
        confidence = min((high_quality_sources / len(search_results)) * 0.8 + 0.2, 1.0)
        synthesis["confidence_level"] = confidence
        
        # Create synthesized content
        synthesis["synthesized_content"] = f"Based on {len(search_results)} sources, the key information includes: " + \
                                        ", ".join([theme["theme"] for theme in synthesis["key_themes"][:3]]) + \
                                        f". Confidence level: {confidence:.2f}"
        
        return synthesis