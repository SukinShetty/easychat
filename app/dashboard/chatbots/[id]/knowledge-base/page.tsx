'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { KnowledgeBase } from '@/components/dashboard/knowledge-base'
import { Button } from '@/components/ui/button'
import { ArrowLeft, Bot, AlertTriangle } from 'lucide-react'
import Link from 'next/link'

interface Chatbot {
  id: string
  name: string
  status: string
  description?: string
}

export default function KnowledgeBasePage() {
  const params = useParams()
  const router = useRouter()
  const chatbotId = params.id as string
  const [chatbot, setChatbot] = useState<Chatbot | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchChatbot = async () => {
      try {
        const response = await fetch(`/api/chatbots/${chatbotId}`)
        if (response.ok) {
          const data = await response.json()
          setChatbot(data)
        } else {
          router.push('/dashboard/chatbots')
        }
      } catch (error) {
        console.error('Error fetching chatbot:', error)
        router.push('/dashboard/chatbots')
      } finally {
        setLoading(false)
      }
    }

    if (chatbotId) {
      fetchChatbot()
    }
  }, [chatbotId, router])

  const handleUploadComplete = async () => {
    // Refresh chatbot status after upload
    const response = await fetch(`/api/chatbots/${chatbotId}`)
    if (response.ok) {
      const data = await response.json()
      setChatbot(data)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!chatbot) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Chatbot Not Found</h1>
          <Link href="/dashboard/chatbots">
            <Button>Back to Chatbots</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-4">
            <Link href={`/dashboard/chatbots/${chatbotId}`}>
              <Button variant="outline" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Chatbot
              </Button>
            </Link>
          </div>
          
          <div className="flex items-center space-x-3">
            <Bot className="h-8 w-8 text-blue-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{chatbot.name}</h1>
              <p className="text-gray-600">Knowledge Base Management</p>
            </div>
          </div>

          {/* Status Alert */}
          {chatbot.status === 'pending_upload' && (
            <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex">
                <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-yellow-800">
                    Chatbot Needs Knowledge Base
                  </h3>
                  <p className="mt-1 text-sm text-yellow-700">
                    This chatbot needs documents uploaded before it can answer questions. Upload your knowledge base files below.
                  </p>
                </div>
              </div>
            </div>
          )}

          {chatbot.status === 'active' && (
            <div className="mt-4 bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex">
                <div className="h-2 w-2 bg-green-400 rounded-full mt-2"></div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-green-800">
                    Chatbot is Active
                  </h3>
                  <p className="mt-1 text-sm text-green-700">
                    Your chatbot is trained and ready to answer questions from the uploaded knowledge base.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Knowledge Base Component */}
        <KnowledgeBase 
          chatbotId={chatbotId} 
          onUploadComplete={handleUploadComplete}
        />
      </div>
    </div>
  )
}