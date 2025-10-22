import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-dev'
import { DocumentService } from '@/lib/services/document-service'
import { ChatbotService } from '@/lib/services/chatbot-service'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const chatbotId = params.id

    // Verify the user owns this chatbot
    const chatbot = await ChatbotService.getChatbot(chatbotId)
    if (!chatbot || chatbot.userId !== session.user.id) {
      return NextResponse.json({ error: 'Chatbot not found or access denied' }, { status: 404 })
    }

    // Parse form data
    const formData = await request.formData()
    const files = formData.getAll('files') as File[]

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files provided' }, { status: 400 })
    }

    // Validate file types
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/msword',
      'text/plain',
      'text/markdown',
      'application/json'
    ]

    const invalidFiles = files.filter(file => !allowedTypes.includes(file.type))
    if (invalidFiles.length > 0) {
      return NextResponse.json({
        error: 'Invalid file types',
        details: `Supported types: PDF, DOCX, DOC, TXT, MD, JSON`
      }, { status: 400 })
    }

    // Process and upload files
    const uploadResults = await DocumentService.processAndIndexFiles({
      chatbotId,
      namespace: chatbot.namespace,
      files,
      userId: session.user.id
    })

    // Update chatbot status to active after successful upload
    await ChatbotService.updateChatbotStatus(chatbotId, 'active')

    return NextResponse.json({
      success: true,
      message: 'Knowledge base updated successfully',
      results: uploadResults
    })

  } catch (error) {
    console.error('Error uploading knowledge base:', error)
    return NextResponse.json(
      { error: 'Failed to upload knowledge base', details: error.message },
      { status: 500 }
    )
  }
}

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

    // Verify the user owns this chatbot
    const chatbot = await ChatbotService.getChatbot(chatbotId)
    if (!chatbot || chatbot.userId !== session.user.id) {
      return NextResponse.json({ error: 'Chatbot not found or access denied' }, { status: 404 })
    }

    // Get knowledge base documents
    const documents = await DocumentService.getKnowledgeBaseDocuments(chatbotId)

    return NextResponse.json({
      chatbotId,
      documents,
      totalDocuments: documents.length
    })

  } catch (error) {
    console.error('Error fetching knowledge base:', error)
    return NextResponse.json(
      { error: 'Failed to fetch knowledge base' },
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
    const { searchParams } = new URL(request.url)
    const documentId = searchParams.get('documentId')

    // Verify the user owns this chatbot
    const chatbot = await ChatbotService.getChatbot(chatbotId)
    if (!chatbot || chatbot.userId !== session.user.id) {
      return NextResponse.json({ error: 'Chatbot not found or access denied' }, { status: 404 })
    }

    if (documentId) {
      // Delete specific document
      await DocumentService.deleteDocument(chatbotId, documentId)
      return NextResponse.json({ 
        success: true, 
        message: 'Document deleted successfully' 
      })
    } else {
      // Clear entire knowledge base
      await DocumentService.clearKnowledgeBase(chatbotId, chatbot.namespace)
      return NextResponse.json({ 
        success: true, 
        message: 'Knowledge base cleared successfully' 
      })
    }

  } catch (error) {
    console.error('Error deleting from knowledge base:', error)
    return NextResponse.json(
      { error: 'Failed to delete from knowledge base' },
      { status: 500 }
    )
  }
}