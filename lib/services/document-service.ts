import { VectorService } from './vector-service'
import { DatabaseService } from './database-service'
import { generateId } from '@/lib/utils'

export interface ProcessedDocument {
  id: string
  filename: string
  originalName: string
  size: number
  type: string
  content: string
  chunks: number
  uploadedAt: Date
  userId: string
  chatbotId: string
}

export interface ProcessFileRequest {
  chatbotId: string
  namespace: string
  files: File[]
  userId: string
}

export interface ProcessFileResult {
  filename: string
  chunks: number
  success: boolean
  error?: string
}

export class DocumentService {
  static async processAndIndexFiles(request: ProcessFileRequest): Promise<ProcessFileResult[]> {
    const results: ProcessFileResult[] = []

    for (const file of request.files) {
      try {
        // Extract text content from file
        const content = await this.extractTextFromFile(file)
        
        if (!content || content.trim().length < 50) {
          results.push({
            filename: file.name,
            chunks: 0,
            success: false,
            error: 'File content too short or empty'
          })
          continue
        }

        // Create document record
        const document: ProcessedDocument = {
          id: generateId(),
          filename: `${Date.now()}_${file.name}`,
          originalName: file.name,
          size: file.size,
          type: file.type,
          content,
          chunks: 0,
          uploadedAt: new Date(),
          userId: request.userId,
          chatbotId: request.chatbotId
        }

        // Convert to vector format and index
        const vectorDocuments = this.prepareForVectorIndexing(document)
        await VectorService.indexContent(request.namespace, vectorDocuments)

        // Update chunks count
        document.chunks = vectorDocuments.length

        // Save document metadata to database
        await DatabaseService.saveDocument(document)

        results.push({
          filename: file.name,
          chunks: vectorDocuments.length,
          success: true
        })

      } catch (error) {
        console.error(`Error processing file ${file.name}:`, error)
        results.push({
          filename: file.name,
          chunks: 0,
          success: false,
          error: error.message
        })
      }
    }

    return results
  }

  static async extractTextFromFile(file: File): Promise<string> {
    const buffer = await file.arrayBuffer()
    const uint8Array = new Uint8Array(buffer)

    switch (file.type) {
      case 'text/plain':
      case 'text/markdown':
        return new TextDecoder().decode(uint8Array)
      
      case 'application/json':
        const jsonText = new TextDecoder().decode(uint8Array)
        try {
          const jsonData = JSON.parse(jsonText)
          return this.extractTextFromJson(jsonData)
        } catch {
          return jsonText
        }
      
      case 'application/pdf':
        return await this.extractTextFromPDF(uint8Array)
      
      case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      case 'application/msword':
        return await this.extractTextFromDocx(uint8Array)
      
      default:
        throw new Error(`Unsupported file type: ${file.type}`)
    }
  }

  private static async extractTextFromPDF(buffer: Uint8Array): Promise<string> {
    // For now, return a placeholder. In production, you'd use a PDF parsing library
    // like pdf-parse or @react-pdf/renderer
    try {
      // This is a simplified PDF text extraction
      // You should install and use 'pdf-parse' package for production
      const text = new TextDecoder().decode(buffer)
      
      // Basic PDF text extraction (very limited)
      const textMatches = text.match(/\/Length\s+\d+\/Filter.*?stream(.*?)endstream/gs)
      if (textMatches) {
        return textMatches
          .map(match => match.replace(/\/Length\s+\d+\/Filter.*?stream/, '').replace('endstream', ''))
          .join(' ')
          .replace(/[^\w\s]/g, ' ')
          .replace(/\s+/g, ' ')
          .trim()
      }
      
      // Fallback: look for readable text
      const readableText = text.match(/[a-zA-Z\s]{10,}/g)
      return readableText ? readableText.join(' ').slice(0, 10000) : ''
      
    } catch (error) {
      throw new Error('Failed to extract text from PDF. Please try converting to TXT format.')
    }
  }

  private static async extractTextFromDocx(buffer: Uint8Array): Promise<string> {
    // Placeholder for DOCX extraction
    // In production, use 'mammoth' or similar library
    try {
      const text = new TextDecoder().decode(buffer)
      
      // Very basic DOCX text extraction (searches for readable content)
      const textMatches = text.match(/[a-zA-Z][a-zA-Z\s.,!?;:'"()-]{20,}/g)
      if (textMatches) {
        return textMatches.join(' ').slice(0, 50000)
      }
      
      throw new Error('No readable text found in document')
      
    } catch (error) {
      throw new Error('Failed to extract text from DOCX. Please try converting to TXT format.')
    }
  }

  private static extractTextFromJson(data: any): string {
    const extractText = (obj: any): string[] => {
      const texts: string[] = []
      
      if (typeof obj === 'string') {
        texts.push(obj)
      } else if (Array.isArray(obj)) {
        obj.forEach(item => texts.push(...extractText(item)))
      } else if (typeof obj === 'object' && obj !== null) {
        Object.values(obj).forEach(value => texts.push(...extractText(value)))
      }
      
      return texts
    }

    return extractText(data).join(' ')
  }

  private static prepareForVectorIndexing(document: ProcessedDocument): any[] {
    // Convert document to the format expected by VectorService
    const chunks = this.chunkText(document.content, 1000, 200)
    
    return chunks.map((chunk, index) => ({
      title: document.originalName,
      content: chunk,
      url: `document://${document.filename}`,
      metadata: {
        description: `Document: ${document.originalName}`,
        keywords: this.extractKeywords(chunk),
        language: 'en',
        documentId: document.id,
        filename: document.filename,
        chunkIndex: index,
        totalChunks: chunks.length,
        type: document.type,
        uploadedAt: document.uploadedAt.toISOString()
      }
    }))
  }

  private static chunkText(text: string, maxChunkSize: number, overlap: number): string[] {
    const chunks: string[] = []
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0)
    
    let currentChunk = ''
    
    for (const sentence of sentences) {
      const sentenceWithPunctuation = sentence.trim() + '.'
      
      if (currentChunk.length + sentenceWithPunctuation.length > maxChunkSize && currentChunk.length > 0) {
        chunks.push(currentChunk.trim())
        
        // Start new chunk with overlap
        const words = currentChunk.split(' ')
        const overlapWords = words.slice(-Math.floor(overlap / 10))
        currentChunk = overlapWords.join(' ') + ' ' + sentenceWithPunctuation
      } else {
        currentChunk += (currentChunk ? ' ' : '') + sentenceWithPunctuation
      }
    }
    
    if (currentChunk.trim()) {
      chunks.push(currentChunk.trim())
    }
    
    return chunks
  }

  private static extractKeywords(text: string): string[] {
    // Simple keyword extraction
    const words = text.toLowerCase()
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 3)
    
    const wordCounts: { [key: string]: number } = {}
    words.forEach(word => {
      wordCounts[word] = (wordCounts[word] || 0) + 1
    })
    
    return Object.entries(wordCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .map(([word]) => word)
  }

  static async getKnowledgeBaseDocuments(chatbotId: string): Promise<ProcessedDocument[]> {
    return await DatabaseService.getChatbotDocuments(chatbotId)
  }

  static async deleteDocument(chatbotId: string, documentId: string): Promise<void> {
    // Get document to find its vectors
    const document = await DatabaseService.getDocument(documentId)
    if (!document || document.chatbotId !== chatbotId) {
      throw new Error('Document not found')
    }

    // Delete vectors from vector database
    const chatbot = await DatabaseService.getChatbot(chatbotId)
    if (chatbot) {
      // Delete document vectors (filter by documentId in metadata)
      await VectorService.deleteDocumentVectors(chatbot.namespace, documentId)
    }

    // Delete document record
    await DatabaseService.deleteDocument(documentId)
  }

  static async clearKnowledgeBase(chatbotId: string, namespace: string): Promise<void> {
    // Clear all vectors for this namespace
    await VectorService.deleteNamespace(namespace)
    
    // Delete all document records for this chatbot
    await DatabaseService.deleteChatbotDocuments(chatbotId)
  }

  static async getDocumentContent(documentId: string): Promise<string> {
    const document = await DatabaseService.getDocument(documentId)
    if (!document) {
      throw new Error('Document not found')
    }
    return document.content
  }

  static async updateDocument(documentId: string, updates: Partial<ProcessedDocument>): Promise<ProcessedDocument> {
    return await DatabaseService.updateDocument(documentId, updates)
  }

  static async getDocumentStats(chatbotId: string): Promise<any> {
    const documents = await this.getKnowledgeBaseDocuments(chatbotId)
    
    const stats = {
      totalDocuments: documents.length,
      totalSize: documents.reduce((sum, doc) => sum + doc.size, 0),
      totalChunks: documents.reduce((sum, doc) => sum + doc.chunks, 0),
      typeBreakdown: documents.reduce((acc, doc) => {
        acc[doc.type] = (acc[doc.type] || 0) + 1
        return acc
      }, {} as { [key: string]: number }),
      latestUpload: documents.length > 0 
        ? Math.max(...documents.map(doc => doc.uploadedAt.getTime()))
        : null
    }
    
    return stats
  }
}