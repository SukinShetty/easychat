import { MongoClient, Db, Collection } from 'mongodb'
import { Chatbot, User, Booking, KnowledgeBaseDocument } from '@/types'

export class DatabaseService {
  private static client: MongoClient
  private static db: Db

  static async initialize() {
    if (!this.client) {
      this.client = new MongoClient(process.env.MONGODB_URI!)
      await this.client.connect()
      this.db = this.client.db()
    }
  }

  // Chatbot operations
  static async saveChatbot(chatbot: Chatbot): Promise<void> {
    await this.initialize()
    await this.db.collection('chatbots').insertOne(chatbot)
  }

  static async getChatbot(id: string): Promise<Chatbot | null> {
    await this.initialize()
    return await this.db.collection('chatbots').findOne({ id })
  }

  static async getUserChatbots(userId: string): Promise<Chatbot[]> {
    await this.initialize()
    return await this.db.collection('chatbots').find({ userId }).toArray()
  }

  static async updateChatbotStatus(id: string, status: string): Promise<void> {
    await this.initialize()
    await this.db.collection('chatbots').updateOne(
      { id },
      { $set: { status, updatedAt: new Date() } }
    )
  }

  static async updateChatbot(id: string, updates: Partial<Chatbot>): Promise<Chatbot> {
    await this.initialize()
    const result = await this.db.collection('chatbots').findOneAndUpdate(
      { id },
      { $set: { ...updates, updatedAt: new Date() } },
      { returnDocument: 'after' }
    )
    return result.value
  }

  static async deleteChatbot(id: string): Promise<void> {
    await this.initialize()
    await this.db.collection('chatbots').deleteOne({ id })
  }

  // Document operations
  static async saveDocument(document: KnowledgeBaseDocument): Promise<void> {
    await this.initialize()
    await this.db.collection('documents').insertOne(document)
  }

  static async getDocument(id: string): Promise<KnowledgeBaseDocument | null> {
    await this.initialize()
    return await this.db.collection('documents').findOne({ id })
  }

  static async getChatbotDocuments(chatbotId: string): Promise<KnowledgeBaseDocument[]> {
    await this.initialize()
    return await this.db.collection('documents').find({ chatbotId }).toArray()
  }

  static async updateDocument(id: string, updates: Partial<KnowledgeBaseDocument>): Promise<KnowledgeBaseDocument> {
    await this.initialize()
    const result = await this.db.collection('documents').findOneAndUpdate(
      { id },
      { $set: updates },
      { returnDocument: 'after' }
    )
    return result.value
  }

  static async deleteDocument(id: string): Promise<void> {
    await this.initialize()
    await this.db.collection('documents').deleteOne({ id })
  }

  static async deleteChatbotDocuments(chatbotId: string): Promise<void> {
    await this.initialize()
    await this.db.collection('documents').deleteMany({ chatbotId })
  }

  // Booking operations
  static async saveBooking(booking: Booking): Promise<void> {
    await this.initialize()
    await this.db.collection('bookings').insertOne(booking)
  }

  static async getBooking(id: string): Promise<Booking | null> {
    await this.initialize()
    return await this.db.collection('bookings').findOne({ id })
  }

  static async getChatbotBookings(chatbotId: string): Promise<Booking[]> {
    await this.initialize()
    return await this.db.collection('bookings').find({ chatbotId }).toArray()
  }

  static async updateBooking(id: string, updates: Partial<Booking>): Promise<Booking> {
    await this.initialize()
    const result = await this.db.collection('bookings').findOneAndUpdate(
      { id },
      { $set: { ...updates, updatedAt: new Date() } },
      { returnDocument: 'after' }
    )
    return result.value
  }

  // Placeholder methods for booking settings (implement as needed)
  static async getBookingSettings(chatbotId: string): Promise<any> {
    await this.initialize()
    return await this.db.collection('booking_settings').findOne({ chatbotId })
  }

  static async updateBookingSettings(chatbotId: string, settings: any): Promise<any> {
    await this.initialize()
    const result = await this.db.collection('booking_settings').findOneAndUpdate(
      { chatbotId },
      { $set: { ...settings, updatedAt: new Date() } },
      { upsert: true, returnDocument: 'after' }
    )
    return result.value
  }

  // User operations
  static async getUser(id: string): Promise<User | null> {
    await this.initialize()
    return await this.db.collection('users').findOne({ id })
  }

  static async saveUser(user: User): Promise<void> {
    await this.initialize()
    await this.db.collection('users').insertOne(user)
  }

  static async updateUser(id: string, updates: Partial<User>): Promise<User> {
    await this.initialize()
    const result = await this.db.collection('users').findOneAndUpdate(
      { id },
      { $set: updates },
      { returnDocument: 'after' }
    )
    return result.value
  }
}