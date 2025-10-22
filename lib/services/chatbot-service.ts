import { Chatbot, CreateChatbotRequest, ChatbotAnalytics } from '@/types'
import { FirecrawlService } from './firecrawl-service'
import { ChromaVectorService } from './chroma-service'
import { DatabaseService } from './database-service'
import { AIService } from './ai-service'
import { generateId, slugify } from '@/lib/utils'

export class ChatbotService {
  static async createChatbot(data: CreateChatbotRequest): Promise<Chatbot> {
    const chatbotId = generateId()
    const namespace = `${slugify(data.name)}-${Date.now()}`
    
    // Create chatbot record
    const chatbot: Chatbot = {
      id: chatbotId,
      userId: data.userId,
      name: data.name,
      description: data.description || '',
      websiteUrl: data.websiteUrl,
      namespace,
      status: 'pending_upload',
      welcomeMessage: data.welcomeMessage || 'Hello! How can I help you today?',
      fallbackMessage: data.fallbackMessage || 'I\'m sorry, I don\'t understand. Can you please rephrase?',
      maxMessages: data.maxMessages || 100,
      temperature: data.temperature || 0.7,
      model: data.model || 'gpt-4',
      features: data.features ? data.features.map(f => ({ 
        id: generateId(),
        name: f,
        type: 'support' as const,
        enabled: true,
        config: {}
      })) : [],
      analytics: {
        totalMessages: 0,
        totalConversations: 0,
        averageResponseTime: 0,
        satisfactionScore: 0,
        conversionRate: 0,
        topQuestions: [],
        monthlyStats: []
      },
      createdAt: new Date(),
      updatedAt: new Date(),
      // Admin-specific fields
      clientName: data.clientName,
      template: data.template,
      systemPrompt: data.systemPrompt,
      styling: data.styling,
      widgetInstalls: 0
    }

    // Save to database
    await DatabaseService.saveChatbot(chatbot)

    // Start training process in background
    this.trainChatbot(chatbot).catch(console.error)

    return chatbot
  }

  static async trainChatbot(chatbot: Chatbot): Promise<void> {
    try {
      // Update status to training
      await DatabaseService.updateChatbotStatus(chatbot.id, 'training')

      // Check if we have uploaded documents for this chatbot
      const documents = await DatabaseService.getChatbotDocuments(chatbot.id)
      
      if (documents.length === 0) {
        // If no documents uploaded, set status to 'pending_upload'
        await DatabaseService.updateChatbotStatus(chatbot.id, 'pending_upload')
        return
      }

      // If we have documents, the chatbot is already trained
      // (documents are indexed when uploaded)
      await DatabaseService.updateChatbotStatus(chatbot.id, 'active')
      
    } catch (error) {
      console.error('Error training chatbot:', error)
      await DatabaseService.updateChatbotStatus(chatbot.id, 'error')
      throw error
    }
  }

  static async trainFromWebsite(chatbot: Chatbot, websiteUrl: string): Promise<void> {
    try {
      // Update status to training
      await DatabaseService.updateChatbotStatus(chatbot.id, 'training')

      // Crawl website using Firecrawl (only if explicitly requested)
      const crawlResult = await FirecrawlService.crawlWebsite(websiteUrl)
      
      // Index content in vector database
      await ChromaVectorService.indexContent(chatbot.namespace, crawlResult.documents)

      // Update status to active
      await DatabaseService.updateChatbotStatus(chatbot.id, 'active')
    } catch (error) {
      console.error('Error training chatbot from website:', error)
      await DatabaseService.updateChatbotStatus(chatbot.id, 'error')
      throw error
    }
  }

  static async updateChatbot(id: string, updates: Partial<Chatbot>): Promise<Chatbot> {
    return await DatabaseService.updateChatbot(id, updates)
  }

  static async deleteChatbot(id: string): Promise<void> {
    const chatbot = await this.getChatbot(id)
    if (chatbot) {
      // Delete vectors from vector database
      await ChromaVectorService.deleteNamespace(chatbot.namespace)
      
      // Delete documents
      await DatabaseService.deleteChatbotDocuments(id)
    }
    
    // Delete chatbot record
    await DatabaseService.deleteChatbot(id)
  }

  static async getChatbot(id: string): Promise<Chatbot | null> {
    return await DatabaseService.getChatbot(id)
  }

  static async getUserChatbots(userId: string): Promise<Chatbot[]> {
    return await DatabaseService.getUserChatbots(userId)
  }

  static async updateChatbot(id: string, updates: Partial<Chatbot>): Promise<Chatbot> {
    return await DatabaseService.updateChatbot(id, updates)
  }

  static async deleteChatbot(id: string): Promise<void> {
    const chatbot = await this.getChatbot(id)
    if (!chatbot) {
      throw new Error('Chatbot not found')
    }

    // Delete from vector database
    await ChromaVectorService.deleteNamespace(chatbot.namespace)
    
    // Delete from database
    await DatabaseService.deleteChatbot(id)
  }

  static async queryChatbot(
    chatbotId: string,
    query: string,
    sessionId?: string,
    userId?: string,
    enableAgno: boolean = true
  ): Promise<{
    response: string;
    enhanced: boolean;
    reasoning?: any[];
    metadata?: any;
  }> {
    const chatbot = await this.getChatbot(chatbotId)
    if (!chatbot) {
      throw new Error('Chatbot not found')
    }

    if (chatbot.status !== 'active') {
      if (chatbot.status === 'pending_upload') {
        return {
          response: 'Please upload your knowledge base documents to start using this chatbot.',
          enhanced: false
        }
      }
      throw new Error('Chatbot is not ready')
    }

    try {
      // Search for relevant content
      const searchResults = await ChromaVectorService.search(chatbot.namespace, query)
      
      // Generate base response using AI
      const baseResponse = await AIService.generateResponse({
        model: chatbot.model,
        temperature: chatbot.temperature,
        query,
        context: searchResults.documents,
        chatbotConfig: chatbot
      })

      // Try to enhance with Agno if enabled and user ID is provided
      if (enableAgno && userId) {
        try {
          const { enhanceWithAgno } = await import('./agno-service')
          const enhanced = await enhanceWithAgno(
            baseResponse,
            query,
            chatbotId,
            userId,
            true // Enable reasoning
          )

          // Update analytics with enhanced response
          await this.updateAnalytics(chatbotId, query, enhanced.response)

          return {
            response: enhanced.response,
            enhanced: enhanced.enhanced,
            reasoning: enhanced.reasoning,
            metadata: enhanced.metadata
          }
        } catch (agnoError) {
          console.warn('Agno enhancement failed:', agnoError)
          // Fall back to base response
        }
      }

      // Update analytics with base response
      await this.updateAnalytics(chatbotId, query, baseResponse)

      return {
        response: baseResponse,
        enhanced: false
      }
    } catch (error) {
      console.error('Error querying chatbot:', error)
      return {
        response: chatbot.fallbackMessage,
        enhanced: false
      }
    }
  }

  // Legacy method for backward compatibility
  static async queryChatbotSimple(
    chatbotId: string,
    query: string,
    sessionId?: string
  ): Promise<string> {
    const result = await this.queryChatbot(chatbotId, query, sessionId, undefined, false)
    return result.response
  }

  static async updateAnalytics(
    chatbotId: string,
    query: string,
    response: string
  ): Promise<void> {
    try {
      const chatbot = await this.getChatbot(chatbotId)
      if (!chatbot) return

      const analytics: ChatbotAnalytics = {
        ...chatbot.analytics,
        totalMessages: chatbot.analytics.totalMessages + 1,
        // Add query to top questions if it's not already there
        topQuestions: this.updateTopQuestions(chatbot.analytics.topQuestions, query)
      }

      await DatabaseService.updateChatbotAnalytics(chatbotId, analytics)
    } catch (error) {
      console.error('Error updating analytics:', error)
    }
  }

  private static updateTopQuestions(topQuestions: string[], newQuery: string): string[] {
    const maxQuestions = 10
    const existingIndex = topQuestions.findIndex(q => 
      q.toLowerCase().includes(newQuery.toLowerCase()) || 
      newQuery.toLowerCase().includes(q.toLowerCase())
    )

    if (existingIndex !== -1) {
      // Move existing question to top
      const [question] = topQuestions.splice(existingIndex, 1)
      return [question, ...topQuestions]
    } else {
      // Add new question to top
      return [newQuery, ...topQuestions].slice(0, maxQuestions)
    }
  }

  static async getChatbotAnalytics(chatbotId: string): Promise<ChatbotAnalytics | null> {
    const chatbot = await this.getChatbot(chatbotId)
    return chatbot?.analytics || null
  }

  static async getAnalytics(chatbotId: string): Promise<ChatbotAnalytics | null> {
    return this.getChatbotAnalytics(chatbotId)
  }

  static async testChatbot(chatbotId: string, testQueries: string[]): Promise<any> {
    const results = []
    
    for (const query of testQueries) {
      try {
        const response = await this.queryChatbot(chatbotId, query)
        results.push({
          query,
          response,
          status: 'success'
        })
      } catch (error) {
        results.push({
          query,
          response: null,
          status: 'error',
          error: error.message
        })
      }
    }

    return results
  }
}

export interface CreateChatbotRequest {
  userId: string
  name: string
  description?: string
  websiteUrl: string
  welcomeMessage?: string
  fallbackMessage?: string
  maxMessages?: number
  temperature?: number
  model?: string
  features?: any[]
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function generateId(): string {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36)
} 