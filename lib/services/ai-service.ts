import OpenAI from 'openai'
import Anthropic from '@anthropic-ai/sdk'
import Groq from 'groq-sdk'
import { Chatbot } from '@/types'
import { SearchDocument } from './vector-service'

export interface AIResponse {
  content: string
  model: string
  usage: {
    promptTokens: number
    completionTokens: number
    totalTokens: number
  }
  responseTime: number
}

export interface GenerateResponseRequest {
  model: string
  temperature: number
  query: string
  context: SearchDocument[]
  chatbotConfig: Chatbot
  conversationHistory?: ConversationMessage[]
}

export interface ConversationMessage {
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
}

export class AIService {
  private static openai: OpenAI
  private static anthropic: Anthropic
  private static groq: Groq

  static initialize() {
    if (process.env.OPENAI_API_KEY) {
      this.openai = new OpenAI({
        apiKey: process.env.OPENAI_API_KEY
      })
    }

    if (process.env.ANTHROPIC_API_KEY) {
      this.anthropic = new Anthropic({
        apiKey: process.env.ANTHROPIC_API_KEY
      })
    }

    if (process.env.GROQ_API_KEY) {
      this.groq = new Groq({
        apiKey: process.env.GROQ_API_KEY
      })
    }
  }

  static async generateResponse(request: GenerateResponseRequest): Promise<string> {
    const startTime = Date.now()
    
    try {
      const systemPrompt = this.buildSystemPrompt(request.chatbotConfig, request.context)
      const messages = this.buildMessages(systemPrompt, request.query, request.conversationHistory)

      let response: string

      if (request.model.startsWith('gpt-') && this.openai) {
        response = await this.generateOpenAIResponse(messages, request.model, request.temperature)
      } else if (request.model.startsWith('claude-') && this.anthropic) {
        response = await this.generateAnthropicResponse(messages, request.model, request.temperature)
      } else if (request.model.startsWith('mixtral-') && this.groq) {
        response = await this.generateGroqResponse(messages, request.model, request.temperature)
      } else {
        // Fallback to OpenAI if available
        if (this.openai) {
          response = await this.generateOpenAIResponse(messages, 'gpt-4o', request.temperature)
        } else {
          throw new Error('No AI provider available')
        }
      }

      return response
    } catch (error) {
      console.error('AI generation error:', error)
      throw new Error(`Failed to generate response: ${error.message}`)
    }
  }

  private static buildSystemPrompt(chatbot: Chatbot, context: SearchDocument[]): string {
    const contextText = context
      .map(doc => `Source: ${doc.title} (${doc.url})\n${doc.content}`)
      .join('\n\n---\n\n')

    return `You are a helpful AI assistant for ${chatbot.name}. You have access to information from the website ${chatbot.websiteUrl}.

INSTRUCTIONS:
1. Answer questions based ONLY on the provided context information
2. If you don't find relevant information in the context, respond with: "${chatbot.fallbackMessage}"
3. Always be helpful, accurate, and concise
4. Maintain a professional and friendly tone
5. When possible, provide specific details and examples from the context
6. If asked about topics not covered in the context, politely redirect users to contact the website directly

CONTEXT INFORMATION:
${contextText}

CHAT BEHAVIOR:
- Welcome message: "${chatbot.welcomeMessage}"
- Fallback message: "${chatbot.fallbackMessage}"
- Maximum conversation length: ${chatbot.maxMessages} messages

Remember: Only use information from the provided context. Do not make up information or use knowledge from your training data about this specific website.`
  }

  private static buildMessages(
    systemPrompt: string,
    query: string,
    conversationHistory?: ConversationMessage[]
  ): any[] {
    const messages = [
      { role: 'system', content: systemPrompt }
    ]

    // Add conversation history if provided
    if (conversationHistory && conversationHistory.length > 0) {
      const recentHistory = conversationHistory.slice(-10) // Keep last 10 messages
      messages.push(...recentHistory.map(msg => ({
        role: msg.role,
        content: msg.content
      })))
    }

    // Add current query
    messages.push({ role: 'user', content: query })

    return messages
  }

  private static async generateOpenAIResponse(
    messages: any[],
    model: string,
    temperature: number
  ): Promise<string> {
    const response = await this.openai.chat.completions.create({
      model,
      messages,
      temperature,
      max_tokens: 1000,
      stream: false
    })

    return response.choices[0]?.message?.content || 'No response generated'
  }

  private static async generateAnthropicResponse(
    messages: any[],
    model: string,
    temperature: number
  ): Promise<string> {
    // Convert messages format for Anthropic
    const systemMessage = messages.find(m => m.role === 'system')
    const userMessages = messages.filter(m => m.role !== 'system')

    const response = await this.anthropic.messages.create({
      model,
      system: systemMessage?.content || '',
      messages: userMessages,
      temperature,
      max_tokens: 1000
    })

    return response.content[0]?.text || 'No response generated'
  }

  private static async generateGroqResponse(
    messages: any[],
    model: string,
    temperature: number
  ): Promise<string> {
    const response = await this.groq.chat.completions.create({
      model,
      messages,
      temperature,
      max_tokens: 1000,
      stream: false
    })

    return response.choices[0]?.message?.content || 'No response generated'
  }

  static async streamResponse(request: GenerateResponseRequest): Promise<AsyncIterable<string>> {
    const systemPrompt = this.buildSystemPrompt(request.chatbotConfig, request.context)
    const messages = this.buildMessages(systemPrompt, request.query, request.conversationHistory)

    if (request.model.startsWith('gpt-') && this.openai) {
      return this.streamOpenAIResponse(messages, request.model, request.temperature)
    } else if (request.model.startsWith('claude-') && this.anthropic) {
      return this.streamAnthropicResponse(messages, request.model, request.temperature)
    } else {
      // Fallback to non-streaming
      const response = await this.generateResponse(request)
      return this.createAsyncIterable([response])
    }
  }

  private static async *streamOpenAIResponse(
    messages: any[],
    model: string,
    temperature: number
  ): AsyncIterable<string> {
    const stream = await this.openai.chat.completions.create({
      model,
      messages,
      temperature,
      max_tokens: 1000,
      stream: true
    })

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content
      if (content) {
        yield content
      }
    }
  }

  private static async *streamAnthropicResponse(
    messages: any[],
    model: string,
    temperature: number
  ): AsyncIterable<string> {
    const systemMessage = messages.find(m => m.role === 'system')
    const userMessages = messages.filter(m => m.role !== 'system')

    const stream = await this.anthropic.messages.create({
      model,
      system: systemMessage?.content || '',
      messages: userMessages,
      temperature,
      max_tokens: 1000,
      stream: true
    })

    for await (const chunk of stream) {
      if (chunk.type === 'content_block_delta') {
        yield chunk.delta.text
      }
    }
  }

  private static async *createAsyncIterable(items: string[]): AsyncIterable<string> {
    for (const item of items) {
      yield item
    }
  }

  static getAvailableModels(): string[] {
    const models: string[] = []

    if (this.openai) {
      models.push('gpt-4o', 'gpt-4', 'gpt-3.5-turbo')
    }

    if (this.anthropic) {
      models.push('claude-3-5-sonnet-20241022', 'claude-3-opus-20240229', 'claude-3-haiku-20240307')
    }

    if (this.groq) {
      models.push('mixtral-8x7b-32768', 'llama2-70b-4096')
    }

    return models
  }

  static async testConnection(provider: 'openai' | 'anthropic' | 'groq'): Promise<boolean> {
    try {
      switch (provider) {
        case 'openai':
          if (!this.openai) return false
          await this.openai.chat.completions.create({
            model: 'gpt-3.5-turbo',
            messages: [{ role: 'user', content: 'test' }],
            max_tokens: 5
          })
          return true

        case 'anthropic':
          if (!this.anthropic) return false
          await this.anthropic.messages.create({
            model: 'claude-3-haiku-20240307',
            messages: [{ role: 'user', content: 'test' }],
            max_tokens: 5
          })
          return true

        case 'groq':
          if (!this.groq) return false
          await this.groq.chat.completions.create({
            model: 'mixtral-8x7b-32768',
            messages: [{ role: 'user', content: 'test' }],
            max_tokens: 5
          })
          return true

        default:
          return false
      }
    } catch (error) {
      console.error(`${provider} connection test failed:`, error)
      return false
    }
  }

  static async enhancePrompt(query: string, context: SearchDocument[]): Promise<string> {
    // Use AI to enhance the user's query based on available context
    if (!this.openai) {
      return query
    }

    const contextTitles = context.map(doc => doc.title).join(', ')
    
    try {
      const response = await this.openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are a query enhancement assistant. Given a user query and available context topics, enhance the query to be more specific and likely to find relevant information. Keep the enhanced query concise and focused.`
          },
          {
            role: 'user',
            content: `Original query: "${query}"\nAvailable context topics: ${contextTitles}\n\nEnhanced query:`
          }
        ],
        max_tokens: 100,
        temperature: 0.3
      })

      return response.choices[0]?.message?.content?.trim() || query
    } catch (error) {
      console.error('Query enhancement failed:', error)
      return query
    }
  }
} 