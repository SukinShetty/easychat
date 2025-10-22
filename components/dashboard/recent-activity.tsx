'use client'

import { useEffect, useState } from 'react'
import { MessageSquare, Calendar, DollarSign, Users } from 'lucide-react'

interface Activity {
  id: string
  type: 'message' | 'booking' | 'payment' | 'lead'
  title: string
  description: string
  timestamp: string
  metadata?: any
}

interface RecentActivityProps {
  userId: string
}

export function RecentActivity({ userId }: RecentActivityProps) {
  const [activities, setActivities] = useState<Activity[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        const response = await fetch(`/api/dashboard/activity?userId=${userId}`)
        if (response.ok) {
          const data = await response.json()
          setActivities(data)
        }
      } catch (error) {
        console.error('Failed to fetch activities:', error)
        // Fallback data for development
        setActivities([
          {
            id: '1',
            type: 'message',
            title: 'New conversation started',
            description: 'Customer Support Bot received a new message',
            timestamp: '5 minutes ago'
          },
          {
            id: '2',
            type: 'booking',
            title: 'Appointment booked',
            description: 'John Doe booked a consultation for tomorrow',
            timestamp: '1 hour ago'
          },
          {
            id: '3',
            type: 'payment',
            title: 'Payment received',
            description: '$99 payment processed successfully',
            timestamp: '2 hours ago'
          },
          {
            id: '4',
            type: 'lead',
            title: 'New lead captured',
            description: 'Sarah Smith submitted contact information',
            timestamp: '3 hours ago'
          },
          {
            id: '5',
            type: 'message',
            title: 'High conversation volume',
            description: 'Sales Assistant handled 50+ messages today',
            timestamp: '4 hours ago'
          }
        ])
      } finally {
        setLoading(false)
      }
    }

    fetchActivities()
  }, [userId])

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'message':
        return MessageSquare
      case 'booking':
        return Calendar
      case 'payment':
        return DollarSign
      case 'lead':
        return Users
      default:
        return MessageSquare
    }
  }

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'message':
        return 'text-blue-600 bg-blue-100'
      case 'booking':
        return 'text-green-600 bg-green-100'
      case 'payment':
        return 'text-yellow-600 bg-yellow-100'
      case 'lead':
        return 'text-purple-600 bg-purple-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded mb-4 w-1/3"></div>
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex space-x-3">
                <div className="w-8 h-8 bg-gray-200 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-gray-200 rounded mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-3/4"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-6">Recent Activity</h2>
        
        {activities.length === 0 ? (
          <div className="text-center py-8">
            <MessageSquare className="mx-auto h-8 w-8 text-gray-400" />
            <p className="mt-2 text-sm text-gray-500">No recent activity</p>
          </div>
        ) : (
          <div className="space-y-4">
            {activities.map((activity) => {
              const Icon = getActivityIcon(activity.type)
              return (
                <div key={activity.id} className="flex space-x-3">
                  <div className={`p-2 rounded-full ${getActivityColor(activity.type)}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                    <p className="text-sm text-gray-500">{activity.description}</p>
                    <p className="text-xs text-gray-400 mt-1">{activity.timestamp}</p>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {activities.length > 0 && (
          <div className="mt-6 text-center">
            <button className="text-sm text-blue-600 hover:text-blue-500">
              View all activity
            </button>
          </div>
        )}
      </div>
    </div>
  )
} 