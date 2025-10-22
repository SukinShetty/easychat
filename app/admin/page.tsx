'use client'

import { useState, useEffect } from 'react'
import { Plus, Edit, Trash2, Eye, Code } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import Link from 'next/link'

interface Chatbot {
  id: string
  name: string
  description: string
  status: 'active' | 'inactive' | 'pending_upload'
  createdAt: string
  messagesCount: number
  widgetInstalls: number
}

export default function AdminDashboard() {
  const [chatbots, setChatbots] = useState<Chatbot[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchChatbots()
  }, [])

  const fetchChatbots = async () => {
    try {
      const res = await fetch('/api/admin/chatbots')
      const data = await res.json()
      setChatbots(data.chatbots || [])
    } catch (error) {
      console.error('Error fetching chatbots:', error)
    } finally {
      setLoading(false)
    }
  }

  const deleteChatbot = async (id: string) => {
    if (!confirm('Are you sure you want to delete this chatbot?')) return

    try {
      await fetch(`/api/admin/chatbots/${id}`, { method: 'DELETE' })
      fetchChatbots()
    } catch (error) {
      console.error('Error deleting chatbot:', error)
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Chatbots</h1>
          <p className="text-gray-600 mt-2">Manage your client chatbots</p>
        </div>
        <Link href="/admin/chatbots/create">
          <Button>
            <Plus className="h-4 w-4 mr-2" />
            New Chatbot
          </Button>
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : chatbots.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <p className="text-gray-500 mb-4">No chatbots created yet</p>
            <Link href="/admin/chatbots/create">
              <Button>Create Your First Chatbot</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {chatbots.map((chatbot) => (
            <Card key={chatbot.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <CardTitle className="text-xl">{chatbot.name}</CardTitle>
                  <Badge variant={chatbot.status === 'active' ? 'default' : 'secondary'}>
                    {chatbot.status}
                  </Badge>
                </div>
                <p className="text-sm text-gray-600 mt-2">{chatbot.description}</p>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm text-gray-600 mb-4">
                  <div className="flex justify-between">
                    <span>Messages:</span>
                    <span className="font-medium">{chatbot.messagesCount}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Widget Installs:</span>
                    <span className="font-medium">{chatbot.widgetInstalls}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Created:</span>
                    <span className="font-medium">{new Date(chatbot.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                
                <div className="flex gap-2">
                  <Link href={`/admin/chatbots/${chatbot.id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                  </Link>
                  <Link href={`/admin/widgets/${chatbot.id}`} className="flex-1">
                    <Button variant="outline" size="sm" className="w-full">
                      <Code className="h-4 w-4 mr-1" />
                      Widget
                    </Button>
                  </Link>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => deleteChatbot(chatbot.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}