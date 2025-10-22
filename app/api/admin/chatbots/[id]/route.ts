import { NextRequest, NextResponse } from 'next/server'
import { withAdmin } from '@/lib/auth-admin'
import { ChatbotService } from '@/lib/services/chatbot-service'
import { DatabaseService } from '@/lib/services/database-service'

// GET /api/admin/chatbots/[id] - Get single chatbot
async function handleGet(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const chatbot = await ChatbotService.getChatbot(params.id)
    
    if (!chatbot) {
      return NextResponse.json(
        { error: 'Chatbot not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({ chatbot })
  } catch (error) {
    console.error('Error fetching chatbot:', error)
    return NextResponse.json(
      { error: 'Failed to fetch chatbot' },
      { status: 500 }
    )
  }
}

// PUT /api/admin/chatbots/[id] - Update chatbot
async function handlePut(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const data = await req.json()
    const chatbot = await ChatbotService.updateChatbot(params.id, data)

    return NextResponse.json({ chatbot })
  } catch (error) {
    console.error('Error updating chatbot:', error)
    return NextResponse.json(
      { error: 'Failed to update chatbot' },
      { status: 500 }
    )
  }
}

// DELETE /api/admin/chatbots/[id] - Delete chatbot
async function handleDelete(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    await ChatbotService.deleteChatbot(params.id)
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Error deleting chatbot:', error)
    return NextResponse.json(
      { error: 'Failed to delete chatbot' },
      { status: 500 }
    )
  }
}

export const GET = withAdmin(handleGet)
export const PUT = withAdmin(handlePut)
export const DELETE = withAdmin(handleDelete)