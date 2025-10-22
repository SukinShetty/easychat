import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-dev'
import { ChatbotService } from '@/lib/services/chatbot-service'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const chatbotId = params.id
    const chatbot = await ChatbotService.getChatbot(chatbotId)

    if (!chatbot || chatbot.userId !== session.user.id) {
      return NextResponse.json({ error: 'Chatbot not found' }, { status: 404 })
    }

    return NextResponse.json(chatbot)
  } catch (error) {
    console.error('Error fetching chatbot:', error)
    return NextResponse.json(
      { error: 'Failed to fetch chatbot' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const chatbotId = params.id
    const updates = await request.json()

    // Verify ownership
    const chatbot = await ChatbotService.getChatbot(chatbotId)
    if (!chatbot || chatbot.userId !== session.user.id) {
      return NextResponse.json({ error: 'Chatbot not found' }, { status: 404 })
    }

    const updatedChatbot = await ChatbotService.updateChatbot(chatbotId, updates)
    return NextResponse.json(updatedChatbot)
  } catch (error) {
    console.error('Error updating chatbot:', error)
    return NextResponse.json(
      { error: 'Failed to update chatbot' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const chatbotId = params.id

    // Verify ownership
    const chatbot = await ChatbotService.getChatbot(chatbotId)
    if (!chatbot || chatbot.userId !== session.user.id) {
      return NextResponse.json({ error: 'Chatbot not found' }, { status: 404 })
    }

    await ChatbotService.deleteChatbot(chatbotId)
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting chatbot:', error)
    return NextResponse.json(
      { error: 'Failed to delete chatbot' },
      { status: 500 }
    )
  }
}