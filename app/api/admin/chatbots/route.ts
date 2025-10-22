import { NextRequest, NextResponse } from 'next/server'
import { withAdmin } from '@/lib/auth-admin'
import { ChatbotService } from '@/lib/services/chatbot-service'
import { DatabaseService } from '@/lib/services/database-service'

// GET /api/admin/chatbots - List all chatbots
async function handleGet(req: NextRequest) {
  try {
    const db = await DatabaseService.getDatabase()
    const chatbotsCollection = db.collection('chatbots')
    
    const chatbots = await chatbotsCollection
      .find({})
      .sort({ createdAt: -1 })
      .toArray()

    // Add analytics data
    const enrichedChatbots = await Promise.all(
      chatbots.map(async (chatbot) => {
        const analytics = await ChatbotService.getAnalytics(chatbot.id)
        return {
          id: chatbot.id,
          name: chatbot.name,
          description: chatbot.description,
          status: chatbot.status,
          createdAt: chatbot.createdAt,
          messagesCount: analytics?.totalMessages || 0,
          widgetInstalls: chatbot.widgetInstalls || 0
        }
      })
    )

    return NextResponse.json({ chatbots: enrichedChatbots })
  } catch (error) {
    console.error('Error fetching chatbots:', error)
    return NextResponse.json(
      { error: 'Failed to fetch chatbots' },
      { status: 500 }
    )
  }
}

// POST /api/admin/chatbots - Create new chatbot
async function handlePost(req: NextRequest) {
  try {
    const data = await req.json()
    
    // Create chatbot with admin context
    const chatbot = await ChatbotService.createChatbot({
      ...data,
      userId: 'admin', // Admin-created chatbots
      features: ['rag', 'agno', 'booking', 'analytics'],
      plan: 'unlimited'
    })

    return NextResponse.json({ chatbot })
  } catch (error) {
    console.error('Error creating chatbot:', error)
    return NextResponse.json(
      { error: 'Failed to create chatbot' },
      { status: 500 }
    )
  }
}

export const GET = withAdmin(handleGet)
export const POST = withAdmin(handlePost)