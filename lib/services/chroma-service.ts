import { ChromaClient, Collection, OpenAIEmbeddingFunction } from 'chromadb'
import { v4 as uuidv4 } from 'uuid'
import { CrawlDocument } from './firecrawl-service'

export interface SearchDocument {
  id: string
  title: string
  content: string
  url: string
  score: number
  metadata?: any
}

export interface SearchResult {
  documents: SearchDocument[]
  totalResults: number
  searchTime: number
}

export interface IndexedDocument {
  id?: string
  title: string
  content: string
  url: string
  type: 'text' | 'pdf' | 'csv' | 'json'
  metadata?: any
  source?: string
  userId?: string
  timestamp?: Date
  totalChunks?: number
}

export class ChromaVectorService {
  private static client: ChromaClient
  private static embeddingFunction: OpenAIEmbeddingFunction
  private static collections: Map<string, Collection> = new Map()

  static initialize() {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OpenAI API key is required for embeddings')
    }

    // Initialize Chroma client (uses local instance by default)
    this.client = new ChromaClient({
      path: process.env.CHROMA_SERVER_URL || 'http://localhost:8000'
    })

    // Initialize OpenAI embedding function
    this.embeddingFunction = new OpenAIEmbeddingFunction({
      openai_api_key: process.env.OPENAI_API_KEY,
      model_name: 'text-embedding-3-small'
    })
  }

  static async getOrCreateCollection(namespace: string): Promise<Collection> {
    if (this.collections.has(namespace)) {
      return this.collections.get(namespace)!
    }

    if (!this.client) {
      this.initialize()
    }

    try {
      // Try to get existing collection
      const collection = await this.client.getCollection({
        name: namespace,
        embeddingFunction: this.embeddingFunction
      })
      this.collections.set(namespace, collection)
      return collection
    } catch (error) {
      // Create new collection if it doesn't exist
      const collection = await this.client.createCollection({
        name: namespace,
        embeddingFunction: this.embeddingFunction,
        metadata: { 
          created_at: new Date().toISOString(),
          type: 'chatbot_knowledge_base'
        }
      })
      this.collections.set(namespace, collection)
      return collection
    }
  }

  static async indexContent(namespace: string, documents: CrawlDocument[] | IndexedDocument[]): Promise<void> {
    const collection = await this.getOrCreateCollection(namespace)
    
    // Prepare documents for indexing
    const ids: string[] = []
    const contents: string[] = []
    const metadatas: any[] = []

    for (const doc of documents) {
      const id = doc.id || uuidv4()
      ids.push(id)
      
      // Combine title and content for better search
      const fullContent = `${doc.title}\n\n${doc.content}`
      contents.push(fullContent)
      
      metadatas.push({
        title: doc.title,
        url: doc.url || '',
        type: doc.type || 'text',
        source: doc.source || 'upload',
        timestamp: new Date().toISOString(),
        ...doc.metadata
      })
    }

    // Index in batches
    const batchSize = 100
    for (let i = 0; i < ids.length; i += batchSize) {
      const batchIds = ids.slice(i, i + batchSize)
      const batchContents = contents.slice(i, i + batchSize)
      const batchMetadatas = metadatas.slice(i, i + batchSize)

      await collection.add({
        ids: batchIds,
        documents: batchContents,
        metadatas: batchMetadatas
      })
    }
  }

  static async search(namespace: string, query: string, limit: number = 10): Promise<SearchResult> {
    const startTime = Date.now()
    
    try {
      const collection = await this.getOrCreateCollection(namespace)
      
      // Perform semantic search
      const results = await collection.query({
        queryTexts: [query],
        nResults: limit
      })

      const documents: SearchDocument[] = []
      if (results.ids[0] && results.documents[0] && results.metadatas[0] && results.distances) {
        for (let i = 0; i < results.ids[0].length; i++) {
          documents.push({
            id: results.ids[0][i],
            title: results.metadatas[0][i]?.title || 'Untitled',
            content: results.documents[0][i] || '',
            url: results.metadatas[0][i]?.url || '',
            score: 1 - (results.distances[0][i] || 0), // Convert distance to similarity score
            metadata: results.metadatas[0][i]
          })
        }
      }

      const searchTime = Date.now() - startTime

      return {
        documents,
        totalResults: documents.length,
        searchTime
      }
    } catch (error) {
      console.error('Error searching vectors:', error)
      throw new Error(`Search failed: ${error.message}`)
    }
  }

  static async deleteNamespace(namespace: string): Promise<void> {
    try {
      await this.client.deleteCollection({ name: namespace })
      this.collections.delete(namespace)
    } catch (error) {
      console.error('Error deleting collection:', error)
    }
  }

  static async updateDocument(namespace: string, documentId: string, updates: Partial<IndexedDocument>): Promise<void> {
    const collection = await this.getOrCreateCollection(namespace)
    
    // Get existing document
    const existing = await collection.get({ ids: [documentId] })
    
    if (!existing.ids.length) {
      throw new Error('Document not found')
    }

    // Update metadata
    const currentMetadata = existing.metadatas[0] || {}
    const updatedMetadata = {
      ...currentMetadata,
      ...updates.metadata,
      updated_at: new Date().toISOString()
    }

    // If content is updated, we need to delete and re-add
    if (updates.content || updates.title) {
      await collection.delete({ ids: [documentId] })
      
      const fullContent = `${updates.title || currentMetadata.title}\n\n${updates.content || existing.documents[0]}`
      
      await collection.add({
        ids: [documentId],
        documents: [fullContent],
        metadatas: [updatedMetadata]
      })
    } else {
      // Just update metadata
      await collection.update({
        ids: [documentId],
        metadatas: [updatedMetadata]
      })
    }
  }

  static async getCollectionStats(namespace: string): Promise<any> {
    try {
      const collection = await this.getOrCreateCollection(namespace)
      const count = await collection.count()
      
      return {
        namespace,
        documentCount: count,
        status: 'active'
      }
    } catch (error) {
      return {
        namespace,
        documentCount: 0,
        status: 'error',
        error: error.message
      }
    }
  }
}