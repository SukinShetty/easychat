import { Index } from '@upstash/vector'
import { CrawlDocument } from './firecrawl-service'

export interface SearchResult {
  documents: SearchDocument[]
  totalResults: number
  searchTime: number
}

export interface SearchDocument {
  id: string
  title: string
  content: string
  url: string
  score: number
  metadata: any
}

export interface IndexedDocument {
  id: string
  content: string
  metadata: {
    title: string
    url: string
    description?: string
    keywords?: string[]
    language?: string
    chunkIndex?: number
    totalChunks?: number
  }
}

export class VectorService {
  private static index: Index

  static initialize() {
    if (!process.env.UPSTASH_VECTOR_REST_URL || !process.env.UPSTASH_VECTOR_REST_TOKEN) {
      throw new Error('Upstash Vector credentials are not configured')
    }

    this.index = new Index({
      url: process.env.UPSTASH_VECTOR_REST_URL,
      token: process.env.UPSTASH_VECTOR_REST_TOKEN
    })
  }

  static async indexContent(namespace: string, documents: CrawlDocument[]): Promise<void> {
    if (!this.index) {
      this.initialize()
    }

    const chunks: IndexedDocument[] = []
    
    for (const doc of documents) {
      const docChunks = this.chunkDocument(doc)
      chunks.push(...docChunks)
    }

    // Index documents in batches
    const batchSize = 100
    for (let i = 0; i < chunks.length; i += batchSize) {
      const batch = chunks.slice(i, i + batchSize)
      await this.indexBatch(namespace, batch)
    }
  }

  private static chunkDocument(doc: CrawlDocument): IndexedDocument[] {
    const chunks: IndexedDocument[] = []
    const maxChunkSize = 1000 // characters
    const overlap = 200 // characters

    // Clean content and split into sentences
    const content = doc.content.replace(/\n+/g, ' ').trim()
    const sentences = content.split(/[.!?]+/).filter(s => s.trim().length > 0)
    
    let currentChunk = ''
    let chunkIndex = 0
    
    for (const sentence of sentences) {
      const sentenceWithPunctuation = sentence.trim() + '.'
      
      if (currentChunk.length + sentenceWithPunctuation.length > maxChunkSize && currentChunk.length > 0) {
        // Save current chunk
        chunks.push({
          id: `${doc.url}_chunk_${chunkIndex}`,
          content: currentChunk.trim(),
          metadata: {
            title: doc.title,
            url: doc.url,
            description: doc.metadata.description,
            keywords: doc.metadata.keywords,
            language: doc.metadata.language,
            chunkIndex,
            totalChunks: 0 // Will be updated later
          }
        })

        // Start new chunk with overlap
        const overlapText = currentChunk.slice(-overlap)
        currentChunk = overlapText + ' ' + sentenceWithPunctuation
        chunkIndex++
      } else {
        currentChunk += (currentChunk ? ' ' : '') + sentenceWithPunctuation
      }
    }

    // Save final chunk if it exists
    if (currentChunk.trim()) {
      chunks.push({
        id: `${doc.url}_chunk_${chunkIndex}`,
        content: currentChunk.trim(),
        metadata: {
          title: doc.title,
          url: doc.url,
          description: doc.metadata.description,
          keywords: doc.metadata.keywords,
          language: doc.metadata.language,
          chunkIndex,
          totalChunks: 0
        }
      })
    }

    // Update totalChunks for all chunks
    chunks.forEach(chunk => {
      chunk.metadata.totalChunks = chunks.length
    })

    return chunks
  }

  private static async indexBatch(namespace: string, documents: IndexedDocument[]): Promise<void> {
    const vectors = documents.map(doc => ({
      id: `${namespace}:${doc.id}`,
      data: doc.content,
      metadata: {
        ...doc.metadata,
        namespace,
        content: doc.content
      }
    }))

    try {
      await this.index.upsert(vectors)
    } catch (error) {
      console.error('Error indexing batch:', error)
      throw new Error(`Failed to index documents: ${error.message}`)
    }
  }

  static async search(namespace: string, query: string, limit: number = 10): Promise<SearchResult> {
    if (!this.index) {
      this.initialize()
    }

    const startTime = Date.now()

    try {
      const result = await this.index.query({
        data: query,
        topK: limit,
        filter: `namespace = '${namespace}'`,
        includeMetadata: true
      })

      const documents: SearchDocument[] = result.map(item => ({
        id: item.id,
        title: item.metadata?.title || 'Untitled',
        content: item.metadata?.content || '',
        url: item.metadata?.url || '',
        score: item.score,
        metadata: item.metadata
      }))

      const searchTime = Date.now() - startTime

      return {
        documents,
        totalResults: result.length,
        searchTime
      }
    } catch (error) {
      console.error('Error searching vectors:', error)
      throw new Error(`Search failed: ${error.message}`)
    }
  }

  static async deleteNamespace(namespace: string): Promise<void> {
    if (!this.index) {
      this.initialize()
    }

    try {
      // Query all vectors in the namespace
      const allVectors = await this.index.query({
        data: '', // Empty query to get all
        topK: 10000, // Large number to get all vectors
        filter: `namespace = '${namespace}'`,
        includeMetadata: false
      })

      // Delete all vectors in batches
      const batchSize = 100
      const ids = allVectors.map(v => v.id)
      
      for (let i = 0; i < ids.length; i += batchSize) {
        const batch = ids.slice(i, i + batchSize)
        await this.index.delete(batch)
      }
    } catch (error) {
      console.error('Error deleting namespace:', error)
      throw new Error(`Failed to delete namespace: ${error.message}`)
    }
  }

  static async deleteDocumentVectors(namespace: string, documentId: string): Promise<void> {
    if (!this.index) {
      this.initialize()
    }

    try {
      // Query vectors for specific document
      const documentVectors = await this.index.query({
        data: '', // Empty query to get all
        topK: 10000, // Large number to get all vectors
        filter: `namespace = '${namespace}' AND documentId = '${documentId}'`,
        includeMetadata: false
      })

      // Delete document vectors in batches
      const batchSize = 100
      const ids = documentVectors.map(v => v.id)
      
      for (let i = 0; i < ids.length; i += batchSize) {
        const batch = ids.slice(i, i + batchSize)
        await this.index.delete(batch)
      }
    } catch (error) {
      console.error('Error deleting document vectors:', error)
      throw new Error(`Failed to delete document vectors: ${error.message}`)
    }
  }

  static async getNamespaceInfo(namespace: string): Promise<NamespaceInfo> {
    if (!this.index) {
      this.initialize()
    }

    try {
      const result = await this.index.query({
        data: '',
        topK: 1,
        filter: `namespace = '${namespace}'`,
        includeMetadata: true
      })

      if (result.length === 0) {
        return {
          namespace,
          documentCount: 0,
          exists: false
        }
      }

      // Get approximate count by querying with a large topK
      const countResult = await this.index.query({
        data: '',
        topK: 10000,
        filter: `namespace = '${namespace}'`,
        includeMetadata: false
      })

      return {
        namespace,
        documentCount: countResult.length,
        exists: true,
        lastUpdated: new Date().toISOString()
      }
    } catch (error) {
      console.error('Error getting namespace info:', error)
      return {
        namespace,
        documentCount: 0,
        exists: false,
        error: error.message
      }
    }
  }

  static async healthCheck(): Promise<boolean> {
    if (!this.index) {
      this.initialize()
    }

    try {
      // Try a simple query to check if the service is working
      await this.index.query({
        data: 'test',
        topK: 1
      })
      return true
    } catch (error) {
      console.error('Vector service health check failed:', error)
      return false
    }
  }

  static async getStats(): Promise<VectorStats> {
    if (!this.index) {
      this.initialize()
    }

    try {
      const info = await this.index.info()
      
      return {
        totalVectors: info.vectorCount || 0,
        dimension: info.dimension || 0,
        indexSize: info.indexSize || 0,
        similarityFunction: info.similarityFunction || 'cosine'
      }
    } catch (error) {
      console.error('Error getting vector stats:', error)
      return {
        totalVectors: 0,
        dimension: 0,
        indexSize: 0,
        similarityFunction: 'cosine',
        error: error.message
      }
    }
  }
}

export interface NamespaceInfo {
  namespace: string
  documentCount: number
  exists: boolean
  lastUpdated?: string
  error?: string
}

export interface VectorStats {
  totalVectors: number
  dimension: number
  indexSize: number
  similarityFunction: string
  error?: string
} 