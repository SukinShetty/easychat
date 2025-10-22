import { NextRequest, NextResponse } from 'next/server'
import { ChatbotService } from '@/lib/services/chatbot-service'

// GET /api/widget/[id]/config - Get widget configuration (public)
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const chatbot = await ChatbotService.getChatbot(params.id)
    
    if (!chatbot) {
      return NextResponse.json(
        { error: 'Widget not found' },
        { status: 404 }
      )
    }

    if (chatbot.status !== 'active') {
      return NextResponse.json(
        { error: 'Widget is not active' },
        { status: 403 }
      )
    }

    // Return only public configuration
    const config = {
      id: chatbot.id,
      name: chatbot.name,
      welcomeMessage: chatbot.welcomeMessage,
      fallbackMessage: chatbot.fallbackMessage,
      primaryColor: chatbot.styling?.primaryColor || '#0066CC',
      position: chatbot.styling?.position || 'bottom-right',
      bubbleIcon: chatbot.styling?.bubbleIcon || 'chat',
      features: chatbot.features || []
    }

    // Track widget load
    await incrementWidgetInstalls(params.id)

    return NextResponse.json({ config })
  } catch (error) {
    console.error('Error fetching widget config:', error)
    return NextResponse.json(
      { error: 'Failed to load widget configuration' },
      { status: 500 }
    )
  }
}

async function incrementWidgetInstalls(chatbotId: string) {
  try {
    const { DatabaseService } = await import('@/lib/services/database-service')
    const db = await DatabaseService.getDatabase()
    
    await db.collection('chatbots').updateOne(
      { id: chatbotId },
      { $inc: { widgetInstalls: 1 } }
    )
  } catch (error) {
    console.error('Error tracking widget install:', error)
  }
}