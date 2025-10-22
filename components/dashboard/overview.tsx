'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Plus, MessageSquare, MoreHorizontal } from 'lucide-react'

interface Chatbot {
  id: string
  name: string
  status: 'active' | 'inactive' | 'training'
  totalMessages: number
  lastActivity: string
}

interface DashboardOverviewProps {
  userId: string
}

export function DashboardOverview({ userId }: DashboardOverviewProps) {
  const [chatbots, setChatbots] = useState<Chatbot[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchChatbots = async () => {
      try {
        const response = await fetch(`/api/chatbots?userId=${userId}`)
        if (response.ok) {
          const data = await response.json()
          setChatbots(data)
        }
      } catch (error) {
        console.error('Failed to fetch chatbots:', error)
        // Fallback data for development
        setChatbots([
          {
            id: '1',
            name: 'Customer Support Bot',
            status: 'active',
            totalMessages: 342,
            lastActivity: '2 hours ago'
          },
          {
            id: '2',
            name: 'Sales Assistant',
            status: 'active',
            totalMessages: 156,
            lastActivity: '1 day ago'
          },
          {
            id: '3',
            name: 'Booking Bot',
            status: 'training',
            totalMessages: 0,
            lastActivity: 'Never'
          }
        ])
      } finally {
        setLoading(false)
      }
    }

    fetchChatbots()
  }, [userId])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'inactive':
        return 'bg-gray-100 text-gray-800'
      case 'training':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4 w-1/4"></div>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-gray-900">Your Chatbots</h2>
          <Link href="/dashboard/chatbots/new">
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Chatbot
            </Button>
          </Link>
        </div>

        {chatbots.length === 0 ? (
          <div className="text-center py-12">
            <MessageSquare className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No chatbots</h3>
            <p className="mt-1 text-sm text-gray-500">Get started by creating your first chatbot.</p>
            <div className="mt-6">
              <Link href="/dashboard/chatbots/new">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Chatbot
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {chatbots.map((chatbot) => (
              <div key={chatbot.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <MessageSquare className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-sm font-medium text-gray-900">{chatbot.name}</h3>
                      <p className="text-sm text-gray-500">
                        {chatbot.totalMessages} messages • Last active {chatbot.lastActivity}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(chatbot.status)}`}>
                      {chatbot.status}
                    </span>
                    <button className="text-gray-400 hover:text-gray-600">
                      <MoreHorizontal className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {chatbots.length > 0 && (
          <div className="mt-6 text-center">
            <Link href="/dashboard/chatbots">
              <Button variant="outline">View All Chatbots</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
} 