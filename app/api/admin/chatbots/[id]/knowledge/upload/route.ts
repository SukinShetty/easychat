import { NextRequest, NextResponse } from 'next/server'
import { withAdmin } from '@/lib/auth-admin'
import { ChatbotService } from '@/lib/services/chatbot-service'
import { DocumentService } from '@/lib/services/document-service'
import { ChromaVectorService } from '@/lib/services/chroma-service'
import { writeFile } from 'fs/promises'
import { join } from 'path'
import { v4 as uuidv4 } from 'uuid'

// POST /api/admin/chatbots/[id]/knowledge/upload - Upload files
async function handlePost(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const chatbot = await ChatbotService.getChatbot(params.id)
    if (!chatbot) {
      return NextResponse.json(
        { error: 'Chatbot not found' },
        { status: 404 }
      )
    }

    const formData = await req.formData()
    const files = formData.getAll('files') as File[]
    
    if (files.length === 0) {
      return NextResponse.json(
        { error: 'No files provided' },
        { status: 400 }
      )
    }

    const uploadedFiles = []

    for (const file of files) {
      const fileId = uuidv4()
      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)
      
      // Save file temporarily for processing
      const tempPath = join(process.cwd(), 'temp', `${fileId}-${file.name}`)
      await writeFile(tempPath, buffer)

      // Process file based on type
      let documents = []
      const fileType = file.name.split('.').pop()?.toLowerCase()

      switch (fileType) {
        case 'pdf':
          documents = await DocumentService.processPDF(tempPath)
          break
        case 'txt':
          documents = await DocumentService.processText(tempPath)
          break
        case 'csv':
          documents = await DocumentService.processCSV(tempPath)
          break
        case 'json':
          documents = await DocumentService.processJSON(tempPath)
          break
        default:
          documents = await DocumentService.processText(tempPath)
      }

      // Index documents in Chroma
      await ChromaVectorService.indexContent(chatbot.namespace, documents)

      // Save file metadata
      const fileMetadata = {
        id: fileId,
        chatbotId: params.id,
        name: file.name,
        type: fileType || 'unknown',
        size: file.size,
        status: 'indexed',
        uploadedAt: new Date(),
        documentCount: documents.length
      }

      uploadedFiles.push(fileMetadata)

      // Save to database
      const db = await DatabaseService.getDatabase()
      await db.collection('knowledge_files').insertOne(fileMetadata)
    }

    // Update chatbot status if needed
    if (chatbot.status === 'pending_upload') {
      await ChatbotService.updateChatbot(params.id, { status: 'active' })
    }

    return NextResponse.json({ 
      success: true,
      files: uploadedFiles 
    })
  } catch (error) {
    console.error('Error uploading files:', error)
    return NextResponse.json(
      { error: 'Failed to upload files' },
      { status: 500 }
    )
  }
}

export const POST = withAdmin(handlePost)