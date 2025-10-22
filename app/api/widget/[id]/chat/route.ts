import { NextRequest, NextResponse } from 'next/server'
import { ChatbotService } from '@/lib/services/chatbot-service'
import { headers } from 'next/headers'

// POST /api/widget/[id]/chat - Handle chat messages (public)
export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { message, sessionId } = await req.json()
    
    if (!message) {
      return NextResponse.json(
        { error: 'Message is required' },
        { status: 400 }
      )
    }

    // Get origin for security check
    const headersList = headers()
    const origin = headersList.get('origin') || headersList.get('referer') || ''
    
    // Query the chatbot
    const result = await ChatbotService.queryChatbot(
      params.id,
      message,
      sessionId,
      origin, // Use origin as userId for tracking
      true // Enable Agno enhancement
    )

    // Create session if not exists
    const newSessionId = sessionId || `widget-${Date.now()}`

    return NextResponse.json({
      response: result.response,
      enhanced: result.enhanced,
      sessionId: newSessionId,
      metadata: result.metadata
    })
  } catch (error) {
    console.error('Error processing chat:', error)
    
    // Try to get fallback message
    try {
      const chatbot = await ChatbotService.getChatbot(params.id)
      return NextResponse.json({
        response: chatbot?.fallbackMessage || 'Sorry, something went wrong. Please try again.',
        enhanced: false,
        sessionId: sessionId || `widget-${Date.now()}`
      })
    } catch (fallbackError) {
      return NextResponse.json(
        { error: 'Failed to process message' },
        { status: 500 }
      )
    }
  }
}

// OPTIONS for CORS preflight
export async function OPTIONS(req: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}