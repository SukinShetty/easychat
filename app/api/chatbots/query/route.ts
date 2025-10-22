import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-dev'
import { ChatbotService } from '@/lib/services/chatbot-service'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { chatbotId, query, userId, sessionId, enableAgno = true } = body

    if (!chatbotId || !query) {
      return NextResponse.json(
        { error: 'chatbotId and query are required' },
        { status: 400 }
      )
    }

    // Verify the user owns this chatbot
    const chatbot = await ChatbotService.getChatbot(chatbotId)
    if (!chatbot || chatbot.userId !== session.user.id) {
      return NextResponse.json({ error: 'Chatbot not found or access denied' }, { status: 404 })
    }

    // Query the chatbot with Agno enhancement
    const result = await ChatbotService.queryChatbot(
      chatbotId,
      query,
      sessionId,
      userId || session.user.id,
      enableAgno
    )

    return NextResponse.json(result)

  } catch (error) {
    console.error('Error in chatbot query:', error)
    return NextResponse.json(
      { error: 'Failed to process query', details: error.message },
      { status: 500 }
    )
  }
}