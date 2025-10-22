'use client'

import { useState, useEffect, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { 
  Send, 
  Brain, 
  Users, 
  Clock, 
  Memory,
  ChevronDown,
  ChevronUp,
  Loader2,
  Bot,
  User,
  Sparkles,
  Activity
} from 'lucide-react'

interface Message {
  id: string
  content: string
  sender: 'user' | 'bot'
  timestamp: Date
  enhanced?: boolean
  reasoning?: Array<{
    step: string
    thinking: string
    timestamp: string
  }>
  memoryContext?: {
    recent_interactions: any[]
    session_id?: string
  }
  metadata?: {
    agentUsed?: string
    executionTime?: number
    teamCoordination?: any[]
    analysisResult?: any
  }
}

interface ChatInterfaceProps {
  chatbotId: string
  userId: string
  sessionId?: string
  enableAgno?: boolean
}

export function ChatInterface({ chatbotId, userId, sessionId, enableAgno = true }: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [showReasoning, setShowReasoning] = useState(true)
  const [showMemory, setShowMemory] = useState(false)
  const [agnoStatus, setAgnoStatus] = useState<'online' | 'offline' | 'checking'>('checking')
  
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const currentSessionId = useRef(sessionId || `session_${Date.now()}`)

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  useEffect(() => {
    checkAgnoStatus()
    loadWelcomeMessage()
  }, [])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const checkAgnoStatus = async () => {
    if (!enableAgno) {
      setAgnoStatus('offline')
      return
    }

    try {
      const response = await fetch('/api/agno/health')
      if (response.ok) {
        setAgnoStatus('online')
      } else {
        setAgnoStatus('offline')
      }
    } catch {
      setAgnoStatus('offline')
    }
  }

  const loadWelcomeMessage = () => {
    const welcomeMessage: Message = {
      id: 'welcome',
      content: `Hello! I'm your AI assistant${agnoStatus === 'online' ? ' with advanced reasoning capabilities' : ''}. How can I help you today?`,
      sender: 'bot',
      timestamp: new Date(),
      enhanced: agnoStatus === 'online'
    }
    setMessages([welcomeMessage])
  }

  const sendMessage = async () => {
    if (!inputValue.trim() || isLoading) return

    const userMessage: Message = {
      id: `user_${Date.now()}`,
      content: inputValue,
      sender: 'user',
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInputValue('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/chatbots/query', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          chatbotId,
          query: inputValue,
          userId,
          sessionId: currentSessionId.current,
          enableAgno: enableAgno && agnoStatus === 'online'
        })
      })

      if (!response.ok) {
        throw new Error('Failed to send message')
      }

      const data = await response.json()
      
      const botMessage: Message = {
        id: `bot_${Date.now()}`,
        content: data.response,
        sender: 'bot',
        timestamp: new Date(),
        enhanced: data.enhanced,
        reasoning: data.reasoning,
        memoryContext: data.metadata?.memoryContext,
        metadata: data.metadata
      }

      setMessages(prev => [...prev, botMessage])
    } catch (error) {
      console.error('Error sending message:', error)
      const errorMessage: Message = {
        id: `error_${Date.now()}`,
        content: 'Sorry, I encountered an error. Please try again.',
        sender: 'bot',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const formatTimestamp = (timestamp: Date) => {
    return timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const ReasoningSteps = ({ reasoning }: { reasoning: Message['reasoning'] }) => {
    const [expanded, setExpanded] = useState(false)

    if (!reasoning || reasoning.length === 0) return null

    return (
      <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center text-sm font-medium text-blue-800 hover:text-blue-900"
        >
          <Brain className="h-4 w-4 mr-2" />
          Reasoning Process ({reasoning.length} steps)
          {expanded ? <ChevronUp className="h-4 w-4 ml-2" /> : <ChevronDown className="h-4 w-4 ml-2" />}
        </button>
        
        {expanded && (
          <div className="mt-3 space-y-2">
            {reasoning.map((step, index) => (
              <div key={index} className="p-2 bg-white rounded border border-blue-100">
                <div className="flex items-center mb-1">
                  <span className="inline-flex items-center justify-center w-5 h-5 bg-blue-100 text-blue-800 text-xs font-medium rounded-full mr-2">
                    {index + 1}
                  </span>
                  <span className="text-sm font-medium text-gray-700">{step.step}</span>
                </div>
                <p className="text-sm text-gray-600 ml-7">{step.thinking}</p>
                <time className="text-xs text-gray-400 ml-7">
                  {new Date(step.timestamp).toLocaleTimeString()}
                </time>
              </div>
            ))}
          </div>
        )}
      </div>
    )
  }

  const MemoryContext = ({ memoryContext }: { memoryContext: Message['memoryContext'] }) => {
    if (!memoryContext || !showMemory) return null

    return (
      <div className="mt-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
        <div className="flex items-center text-sm font-medium text-purple-800 mb-2">
          <Memory className="h-4 w-4 mr-2" />
          Memory Context
        </div>
        <div className="text-xs text-purple-600">
          Session: {memoryContext.session_id}
        </div>
        {memoryContext.recent_interactions && memoryContext.recent_interactions.length > 0 && (
          <div className="mt-2">
            <div className="text-xs font-medium text-purple-700 mb-1">Recent Interactions:</div>
            <div className="text-xs text-purple-600">
              {memoryContext.recent_interactions.length} previous interactions available
            </div>
          </div>
        )}
      </div>
    )
  }

  const MessageMetadata = ({ metadata }: { metadata: Message['metadata'] }) => {
    if (!metadata) return null

    return (
      <div className="mt-2 text-xs text-gray-500 space-y-1">
        {metadata.agentUsed && (
          <div className="flex items-center">
            <Users className="h-3 w-3 mr-1" />
            Agent: {metadata.agentUsed}
          </div>
        )}
        {metadata.executionTime && (
          <div className="flex items-center">
            <Clock className="h-3 w-3 mr-1" />
            Response time: {metadata.executionTime.toFixed(2)}s
          </div>
        )}
        {metadata.teamCoordination && metadata.teamCoordination.length > 0 && (
          <div className="flex items-center">
            <Activity className="h-3 w-3 mr-1" />
            Team coordination: {metadata.teamCoordination.length} agents
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full max-h-[600px] bg-white border border-gray-200 rounded-lg">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center space-x-2">
          <Bot className="h-6 w-6 text-blue-600" />
          <h3 className="font-medium text-gray-900">AI Chat Assistant</h3>
        </div>
        
        <div className="flex items-center space-x-2">
          {/* Agno Status */}
          <div className="flex items-center space-x-1">
            <div className={`w-2 h-2 rounded-full ${
              agnoStatus === 'online' ? 'bg-green-400' : 
              agnoStatus === 'offline' ? 'bg-gray-400' : 
              'bg-yellow-400'
            }`} />
            <span className="text-xs text-gray-600">
              {agnoStatus === 'online' && enableAgno ? 'Enhanced AI' : 'Standard AI'}
            </span>
          </div>

          {/* Controls */}
          <div className="flex items-center space-x-1">
            <button
              onClick={() => setShowReasoning(!showReasoning)}
              className={`p-1.5 rounded-md text-xs ${
                showReasoning ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-600'
              }`}
              title="Toggle reasoning display"
            >
              <Brain className="h-3 w-3" />
            </button>
            <button
              onClick={() => setShowMemory(!showMemory)}
              className={`p-1.5 rounded-md text-xs ${
                showMemory ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-600'
              }`}
              title="Toggle memory display"
            >
              <Memory className="h-3 w-3" />
            </button>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[80%] ${
              message.sender === 'user' 
                ? 'bg-blue-600 text-white' 
                : 'bg-gray-100 text-gray-900'
              } rounded-lg px-4 py-2`}
            >
              <div className="flex items-start space-x-2">
                {message.sender === 'bot' && (
                  <div className={`flex-shrink-0 ${
                    message.enhanced ? 'text-blue-600' : 'text-gray-500'
                  }`}>
                    {message.enhanced ? <Sparkles className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                  </div>
                )}
                <div className="flex-1">
                  <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                  
                  {message.enhanced && (
                    <div className="mt-1 text-xs opacity-75 flex items-center">
                      <Sparkles className="h-3 w-3 mr-1" />
                      Enhanced with reasoning
                    </div>
                  )}
                </div>
                {message.sender === 'user' && (
                  <User className="h-4 w-4 flex-shrink-0 text-white" />
                )}
              </div>
              
              <div className="mt-1 text-xs opacity-75">
                {formatTimestamp(message.timestamp)}
              </div>

              {/* Reasoning Steps */}
              {message.reasoning && showReasoning && (
                <ReasoningSteps reasoning={message.reasoning} />
              )}

              {/* Memory Context */}
              {message.memoryContext && (
                <MemoryContext memoryContext={message.memoryContext} />
              )}

              {/* Metadata */}
              {message.metadata && (
                <MessageMetadata metadata={message.metadata} />
              )}
            </div>
          </div>
        ))}
        
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 rounded-lg px-4 py-2 flex items-center space-x-2">
              <Loader2 className="h-4 w-4 animate-spin text-gray-500" />
              <span className="text-sm text-gray-600">Thinking...</span>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex space-x-2">
          <textarea
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Type your message..."
            className="flex-1 resize-none border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows={1}
            disabled={isLoading}
          />
          <Button
            onClick={sendMessage}
            disabled={isLoading || !inputValue.trim()}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
        
        {enableAgno && agnoStatus === 'online' && (
          <div className="mt-2 text-xs text-gray-500 flex items-center">
            <Sparkles className="h-3 w-3 mr-1" />
            Enhanced AI with reasoning and memory enabled
          </div>
        )}
      </div>
    </div>
  )
}