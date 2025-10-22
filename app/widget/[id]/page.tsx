'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams } from 'next/navigation'
import { Send, X, Minimize2, Maximize2 } from 'lucide-react'

interface Message {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

interface ChatbotConfig {
  id: string
  name: string
  welcomeMessage: string
  fallbackMessage: string
  primaryColor: string
}

export default function WidgetPage() {
  const params = useParams()
  const chatbotId = params.id as string
  
  const [config, setConfig] = useState<ChatbotConfig | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [isMinimized, setIsMinimized] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    fetchConfig()
  }, [chatbotId])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const fetchConfig = async () => {
    try {
      const res = await fetch(`/api/widget/${chatbotId}/config`)
      const data = await res.json()
      setConfig(data.config)
      
      // Add welcome message
      if (data.config.welcomeMessage) {
        setMessages([{
          id: '1',
          role: 'assistant',
          content: data.config.welcomeMessage,
          timestamp: new Date()
        }])
      }
    } catch (error) {
      console.error('Error fetching config:', error)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const sendMessage = async () => {
    if (!input.trim() || loading) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch(`/api/widget/${chatbotId}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          message: input,
          sessionId: sessionStorage.getItem('widget-session') || Date.now().toString()
        })
      })

      const data = await res.json()
      
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.response || config?.fallbackMessage || 'Sorry, I couldn\'t process that.',
        timestamp: new Date()
      }

      setMessages(prev => [...prev, assistantMessage])
      
      // Store session ID
      if (data.sessionId) {
        sessionStorage.setItem('widget-session', data.sessionId)
      }
    } catch (error) {
      console.error('Error sending message:', error)
      
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: config?.fallbackMessage || 'Sorry, something went wrong. Please try again.',
        timestamp: new Date()
      }
      
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setLoading(false)
    }
  }

  if (!config) {
    return <div className="flex items-center justify-center h-screen">Loading...</div>
  }

  const primaryColor = config.primaryColor || '#0066CC'

  return (
    <div className="h-screen flex flex-col bg-white">
      {/* Header */}
      <div 
        className="flex items-center justify-between p-4 text-white shadow-md"
        style={{ backgroundColor: primaryColor }}
      >
        <h3 className="font-semibold">{config.name}</h3>
        <div className="flex gap-2">
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1 hover:bg-white/20 rounded"
          >
            {isMinimized ? <Maximize2 className="h-5 w-5" /> : <Minimize2 className="h-5 w-5" />}
          </button>
          <button
            onClick={() => window.parent.postMessage({ type: 'close-widget' }, '*')}
            className="p-1 hover:bg-white/20 rounded"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className={`flex-1 overflow-y-auto p-4 space-y-4 ${isMinimized ? 'hidden' : ''}`}>
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] p-3 rounded-lg ${
                message.role === 'user'
                  ? 'text-white'
                  : 'bg-gray-100 text-gray-800'
              }`}
              style={message.role === 'user' ? { backgroundColor: primaryColor } : {}}
            >
              <p className="text-sm whitespace-pre-wrap">{message.content}</p>
              <p className="text-xs opacity-70 mt-1">
                {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="bg-gray-100 p-3 rounded-lg">
              <div className="flex space-x-2">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className={`border-t p-4 ${isMinimized ? 'hidden' : ''}`}>
        <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 p-2 border rounded-lg focus:outline-none focus:ring-2"
            style={{ focusBorderColor: primaryColor }}
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="p-2 text-white rounded-lg disabled:opacity-50 hover:opacity-90 transition-opacity"
            style={{ backgroundColor: primaryColor }}
          >
            <Send className="h-5 w-5" />
          </button>
        </form>
      </div>
    </div>
  )
}