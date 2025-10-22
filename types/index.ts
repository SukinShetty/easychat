export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  role: 'admin' | 'client' | 'user'
  plan: 'free' | 'basic' | 'pro' | 'enterprise'
  stripeCustomerId?: string
  createdAt: Date
  updatedAt: Date
}

export interface Chatbot {
  id: string
  userId: string
  name: string
  description: string
  websiteUrl: string
  namespace: string
  status: 'active' | 'inactive' | 'pending_upload' | 'error'
  avatar?: string
  primaryColor?: string
  secondaryColor?: string
  welcomeMessage: string
  fallbackMessage: string
  maxMessages: number
  temperature: number
  model: string
  features: ChatbotFeature[]
  analytics: ChatbotAnalytics
  createdAt: Date
  updatedAt: Date
  // Admin-specific fields
  clientName?: string
  template?: string
  systemPrompt?: string
  styling?: {
    primaryColor: string
    position: string
    bubbleIcon: string
  }
  widgetInstalls?: number
}

export interface ChatbotFeature {
  id: string
  name: string
  type: 'booking' | 'payment' | 'lead' | 'support' | 'custom'
  enabled: boolean
  config: Record<string, any>
}

export interface ChatbotAnalytics {
  totalMessages: number
  totalConversations: number
  averageResponseTime: number
  satisfactionScore: number
  conversionRate: number
  topQuestions: string[]
  monthlyStats: MonthlyStats[]
}

export interface MonthlyStats {
  month: string
  messages: number
  conversations: number
  conversions: number
  revenue: number
}

export interface Conversation {
  id: string
  chatbotId: string
  userId?: string
  sessionId: string
  messages: Message[]
  status: 'active' | 'completed' | 'abandoned'
  satisfaction?: number
  tags: string[]
  createdAt: Date
  updatedAt: Date
}

export interface Message {
  id: string
  role: 'user' | 'assistant' | 'system'
  content: string
  timestamp: Date
  metadata?: Record<string, any>
}

export interface ChatbotTemplate {
  id: string
  name: string
  description: string
  category: 'ecommerce' | 'healthcare' | 'education' | 'finance' | 'general'
  features: string[]
  config: ChatbotConfig
  preview: string
  isPremium: boolean
}

export interface ChatbotConfig {
  welcomeMessage: string
  fallbackMessage: string
  maxMessages: number
  temperature: number
  model: string
  features: ChatbotFeature[]
  styling: ChatbotStyling
}

export interface ChatbotStyling {
  primaryColor: string
  secondaryColor: string
  fontFamily: string
  borderRadius: string
  chatBubbleStyle: 'rounded' | 'sharp' | 'bubble'
  position: 'bottom-right' | 'bottom-left' | 'center'
}

export interface Integration {
  id: string
  name: string
  type: 'webhook' | 'api' | 'crm' | 'calendar' | 'payment'
  config: Record<string, any>
  enabled: boolean
  chatbotId: string
}

export interface Booking {
  id: string
  chatbotId: string
  conversationId: string
  customerName: string
  customerEmail: string
  customerPhone?: string
  service: string
  dateTime: Date
  duration: number
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed'
  notes?: string
  createdAt: Date
}

export interface Payment {
  id: string
  chatbotId: string
  conversationId: string
  amount: number
  currency: string
  status: 'pending' | 'completed' | 'failed' | 'refunded'
  stripePaymentIntentId?: string
  description: string
  customerEmail: string
  createdAt: Date
}

export interface Lead {
  id: string
  chatbotId: string
  conversationId: string
  name: string
  email: string
  phone?: string
  company?: string
  score: number
  source: string
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost'
  notes?: string
  createdAt: Date
}

export interface ApiKey {
  id: string
  userId: string
  name: string
  key: string
  permissions: string[]
  lastUsed?: Date
  createdAt: Date
}

export interface Subscription {
  id: string
  userId: string
  stripeSubscriptionId: string
  plan: string
  status: 'active' | 'cancelled' | 'past_due' | 'unpaid'
  currentPeriodStart: Date
  currentPeriodEnd: Date
  createdAt: Date
}

export interface ActivityLog {
  id: string
  userId: string
  action: string
  resource: string
  resourceId: string
  metadata?: Record<string, any>
  timestamp: Date
}

export interface NotificationSettings {
  id: string
  userId: string
  emailNotifications: boolean
  pushNotifications: boolean
  smsNotifications: boolean
  webhookUrl?: string
  notificationTypes: string[]
}

export interface DashboardStats {
  totalChatbots: number
  totalConversations: number
  totalMessages: number
  totalRevenue: number
  averageResponseTime: number
  satisfactionScore: number
  conversionRate: number
  monthlyGrowth: number
}

// Admin-specific types
export interface CreateChatbotRequest {
  userId: string
  name: string
  clientName: string
  websiteUrl: string
  description?: string
  template?: string
  model?: string
  temperature?: number
  systemPrompt?: string
  welcomeMessage?: string
  fallbackMessage?: string
  styling?: {
    primaryColor: string
    position: string
    bubbleIcon: string
  }
  features?: string[]
  maxMessages?: number
  plan?: string
} 