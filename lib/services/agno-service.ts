/**
 * Agno Service Integration
 * Service for connecting Next.js frontend to Agno backend
 */

interface AgnoConfig {
  baseUrl: string;
  apiKey?: string;
  timeout: number;
}

interface ChatRequest {
  message: string;
  chatbotId: string;
  userId: string;
  sessionId?: string;
  enableReasoning?: boolean;
  useMemory?: boolean;
  context?: Record<string, any>;
}

interface ReasoningRequest {
  query: string;
  chatbotId: string;
  userId: string;
  reasoningType?: 'step_by_step' | 'chain_of_thought' | 'problem_solving';
  maxSteps?: number;
}

interface TeamQueryRequest {
  query: string;
  chatbotId: string;
  userId: string;
  teamType?: 'general' | 'finance' | 'booking' | 'research';
  enableReasoning?: boolean;
}

interface ChatResponse {
  response: string;
  reasoningSteps?: Array<{
    step: string;
    thinking: string;
    timestamp: string;
  }>;
  memoryContext?: {
    recent_interactions: any[];
    session_id?: string;
  };
  agentUsed?: string;
  executionTime: number;
  metadata?: Record<string, any>;
}

interface ReasoningResponse {
  reasoningChain: Array<{
    step_number: number;
    thought: string;
    reasoning: string;
    timestamp: string;
  }>;
  conclusion: string;
  confidence: number;
  executionTime: number;
}

interface TeamResponse {
  result: string;
  agentCoordination: Array<{
    agent: string;
    action: string;
    result: string;
    timestamp: string;
  }>;
  reasoningSteps?: any[];
  executionTime: number;
}

export class AgnoService {
  private config: AgnoConfig;
  private authToken?: string;

  constructor(config: Partial<AgnoConfig> = {}) {
    this.config = {
      baseUrl: process.env.AGNO_BACKEND_URL || 'http://localhost:8000',
      apiKey: process.env.AGNO_API_KEY,
      timeout: 30000,
      ...config
    };
  }

  setAuthToken(token: string) {
    this.authToken = token;
  }

  private async makeRequest<T>(
    endpoint: string, 
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.config.baseUrl}${endpoint}`;
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    // Add authorization header
    if (this.authToken) {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    } else if (this.config.apiKey) {
      headers['X-API-Key'] = this.config.apiKey;
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(`Agno API Error: ${response.status} - ${errorData.detail || response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      if (error.name === 'AbortError') {
        throw new Error('Agno API request timeout');
      }
      throw error;
    }
  }

  /**
   * Send a chat message with optional reasoning and memory
   */
  async chat(request: ChatRequest): Promise<ChatResponse> {
    return this.makeRequest<ChatResponse>('/chat', {
      method: 'POST',
      body: JSON.stringify({
        message: request.message,
        chatbot_id: request.chatbotId,
        user_id: request.userId,
        session_id: request.sessionId,
        enable_reasoning: request.enableReasoning ?? true,
        use_memory: request.useMemory ?? true,
        context: request.context
      })
    });
  }

  /**
   * Perform dedicated reasoning on a query
   */
  async reason(request: ReasoningRequest): Promise<ReasoningResponse> {
    return this.makeRequest<ReasoningResponse>('/reason', {
      method: 'POST',
      body: JSON.stringify({
        query: request.query,
        chatbot_id: request.chatbotId,
        user_id: request.userId,
        reasoning_type: request.reasoningType || 'step_by_step',
        max_steps: request.maxSteps || 5
      })
    });
  }

  /**
   * Execute multi-agent team query
   */
  async teamQuery(request: TeamQueryRequest): Promise<TeamResponse> {
    return this.makeRequest<TeamResponse>('/team-query', {
      method: 'POST',
      body: JSON.stringify({
        query: request.query,
        chatbot_id: request.chatbotId,
        user_id: request.userId,
        team_type: request.teamType || 'general',
        enable_reasoning: request.enableReasoning ?? true
      })
    });
  }

  /**
   * Get memory for a chatbot
   */
  async getMemory(chatbotId: string, limit: number = 10): Promise<{
    chatbot_id: string;
    memories: any[];
    count: number;
  }> {
    return this.makeRequest(`/memory/${chatbotId}?limit=${limit}`);
  }

  /**
   * Clear memory for a chatbot
   */
  async clearMemory(chatbotId: string): Promise<{
    chatbot_id: string;
    status: string;
  }> {
    return this.makeRequest(`/memory/${chatbotId}`, {
      method: 'DELETE'
    });
  }

  /**
   * Get agent status for a chatbot
   */
  async getAgentStatus(chatbotId: string): Promise<{
    chatbot_id: string;
    active_agents: string[];
    total_cached_agents: number;
    memory_storage_type: string;
  }> {
    return this.makeRequest(`/agents/${chatbotId}/status`);
  }

  /**
   * Refresh agents for a chatbot
   */
  async refreshAgents(chatbotId: string): Promise<{
    chatbot_id: string;
    status: string;
    removed_agents: string[];
  }> {
    return this.makeRequest(`/agents/${chatbotId}/refresh`, {
      method: 'POST'
    });
  }

  /**
   * Health check for Agno backend
   */
  async healthCheck(): Promise<{
    status: string;
    timestamp: string;
    version: string;
  }> {
    return this.makeRequest('/health');
  }

  /**
   * Enhanced chat with automatic agent selection
   */
  async enhancedChat(
    message: string,
    chatbotId: string,
    userId: string,
    options: {
      sessionId?: string;
      enableReasoning?: boolean;
      useMemory?: boolean;
      preferredAgent?: 'general' | 'finance' | 'booking' | 'reasoning';
      context?: Record<string, any>;
    } = {}
  ): Promise<ChatResponse> {
    // Analyze message to determine best approach
    const analysis = this.analyzeMessage(message);
    
    // Use team query for complex requests
    if (analysis.complexity === 'high' || analysis.requiresMultipleAgents) {
      const teamResponse = await this.teamQuery({
        query: message,
        chatbotId,
        userId,
        teamType: analysis.suggestedTeam,
        enableReasoning: options.enableReasoning ?? true
      });

      return {
        response: teamResponse.result,
        reasoningSteps: teamResponse.reasoningSteps,
        agentUsed: `team_${analysis.suggestedTeam}`,
        executionTime: teamResponse.executionTime,
        metadata: {
          teamCoordination: teamResponse.agentCoordination,
          analysisResult: analysis
        }
      };
    }

    // Use regular chat for simpler requests
    return this.chat({
      message,
      chatbotId,
      userId,
      sessionId: options.sessionId,
      enableReasoning: options.enableReasoning,
      useMemory: options.useMemory,
      context: options.context
    });
  }

  /**
   * Analyze message to determine complexity and approach
   */
  private analyzeMessage(message: string): {
    complexity: 'low' | 'medium' | 'high';
    requiresMultipleAgents: boolean;
    suggestedTeam: 'general' | 'finance' | 'booking' | 'research';
    detectedIntents: string[];
  } {
    const messageLower = message.toLowerCase();
    
    // Intent detection
    const intents = {
      booking: ['book', 'schedule', 'appointment', 'reserve', 'meeting'],
      finance: ['price', 'cost', 'payment', 'billing', 'money', 'finance'],
      research: ['search', 'find', 'research', 'information', 'data'],
      support: ['help', 'problem', 'issue', 'support', 'trouble']
    };

    const detectedIntents = Object.keys(intents).filter(intent =>
      intents[intent].some(keyword => messageLower.includes(keyword))
    );

    // Complexity analysis
    const complexityIndicators = [
      messageLower.includes('and'),
      messageLower.includes('also'),
      messageLower.includes('then'),
      messageLower.split(' ').length > 15,
      detectedIntents.length > 1
    ];

    const complexity = complexityIndicators.filter(Boolean).length >= 3 ? 'high' :
                     complexityIndicators.filter(Boolean).length >= 1 ? 'medium' : 'low';

    // Team suggestion
    let suggestedTeam: 'general' | 'finance' | 'booking' | 'research' = 'general';
    if (detectedIntents.includes('finance')) suggestedTeam = 'finance';
    else if (detectedIntents.includes('booking')) suggestedTeam = 'booking';
    else if (detectedIntents.includes('research')) suggestedTeam = 'research';

    return {
      complexity,
      requiresMultipleAgents: complexity === 'high' || detectedIntents.length > 1,
      suggestedTeam,
      detectedIntents
    };
  }

  /**
   * Stream chat responses (if supported by backend)
   */
  async streamChat(
    request: ChatRequest,
    onChunk: (chunk: string) => void,
    onComplete: (response: ChatResponse) => void,
    onError: (error: Error) => void
  ): Promise<void> {
    // This would implement Server-Sent Events or WebSocket streaming
    // For now, simulate streaming by breaking up the response
    try {
      const response = await this.chat(request);
      
      // Simulate streaming by sending chunks
      const words = response.response.split(' ');
      for (let i = 0; i < words.length; i++) {
        setTimeout(() => {
          onChunk(words[i] + ' ');
          if (i === words.length - 1) {
            onComplete(response);
          }
        }, i * 100); // 100ms delay between words
      }
    } catch (error) {
      onError(error instanceof Error ? error : new Error(String(error)));
    }
  }
}

// Singleton instance
export const agnoService = new AgnoService();

// Helper functions for integration with existing chatbot service
export async function enhanceWithAgno(
  originalResponse: string,
  message: string,
  chatbotId: string,
  userId: string,
  enableReasoning: boolean = true
): Promise<{
  enhanced: boolean;
  response: string;
  reasoning?: any[];
  metadata?: any;
}> {
  try {
    // Only enhance if Agno backend is available
    await agnoService.healthCheck();
    
    const agnoResponse = await agnoService.enhancedChat(
      message,
      chatbotId,
      userId,
      { enableReasoning }
    );

    return {
      enhanced: true,
      response: agnoResponse.response,
      reasoning: agnoResponse.reasoningSteps,
      metadata: {
        originalResponse,
        agentUsed: agnoResponse.agentUsed,
        executionTime: agnoResponse.executionTime,
        memoryContext: agnoResponse.memoryContext
      }
    };
  } catch (error) {
    console.warn('Agno enhancement failed, using original response:', error);
    return {
      enhanced: false,
      response: originalResponse
    };
  }
}