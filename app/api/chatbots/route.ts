import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-dev'
import { ChatbotService } from '@/lib/services/chatbot-service'
import { CreateChatbotSchema } from '@/lib/validations/chatbot'

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const chatbots = await ChatbotService.getUserChatbots(session.user.id)
    return NextResponse.json(chatbots)
  } catch (error) {
    console.error('Error fetching chatbots:', error)
    return NextResponse.json(
      { error: 'Failed to fetch chatbots' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const validatedData = CreateChatbotSchema.parse(body)

    const chatbot = await ChatbotService.createChatbot({
      ...validatedData,
      userId: session.user.id,
    })

    return NextResponse.json(chatbot, { status: 201 })
  } catch (error) {
    console.error('Error creating chatbot:', error)
    if (error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }
    return NextResponse.json(
      { error: 'Failed to create chatbot' },
      { status: 500 }
    )
  }
} 