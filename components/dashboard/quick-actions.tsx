'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Plus, MessageSquare, BarChart3, Settings } from 'lucide-react'

export function QuickActions() {
  return (
    <div className="flex items-center space-x-3">
      <Link href="/dashboard/chatbots/new">
        <Button>
          <Plus className="h-4 w-4 mr-2" />
          New Chatbot
        </Button>
      </Link>
      
      <Link href="/dashboard/conversations">
        <Button variant="outline">
          <MessageSquare className="h-4 w-4 mr-2" />
          View Conversations
        </Button>
      </Link>
      
      <Link href="/dashboard/analytics">
        <Button variant="outline">
          <BarChart3 className="h-4 w-4 mr-2" />
          Analytics
        </Button>
      </Link>
      
      <Link href="/dashboard/settings">
        <Button variant="outline" size="sm">
          <Settings className="h-4 w-4" />
        </Button>
      </Link>
    </div>
  )
} 