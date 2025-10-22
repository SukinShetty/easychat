import { Booking, Chatbot } from '@/types'
import { DatabaseService } from './database-service'
import { NotificationService } from './notification-service'
import { generateId } from '@/lib/utils'

export interface CreateBookingRequest {
  chatbotId: string
  conversationId: string
  customerName: string
  customerEmail: string
  customerPhone?: string
  service: string
  dateTime: Date
  duration: number
  notes?: string
}

export interface BookingSlot {
  startTime: Date
  endTime: Date
  available: boolean
  service?: string
}

export interface BookingSettings {
  workingHours: {
    start: string // HH:MM format
    end: string
  }
  workingDays: number[] // 0 = Sunday, 1 = Monday, etc.
  slotDuration: number // minutes
  bufferTime: number // minutes between bookings
  maxAdvanceBooking: number // days
  minAdvanceBooking: number // hours
  services: BookingServiceOption[]
}

export interface BookingServiceOption {
  id: string
  name: string
  description: string
  duration: number // minutes
  price?: number
  currency?: string
}

export class BookingService {
  static async createBooking(request: CreateBookingRequest): Promise<Booking> {
    // Validate booking slot availability
    const isAvailable = await this.isSlotAvailable(
      request.chatbotId,
      request.dateTime,
      request.duration
    )

    if (!isAvailable) {
      throw new Error('Selected time slot is not available')
    }

    // Create booking
    const booking: Booking = {
      id: generateId(),
      chatbotId: request.chatbotId,
      conversationId: request.conversationId,
      customerName: request.customerName,
      customerEmail: request.customerEmail,
      customerPhone: request.customerPhone,
      service: request.service,
      dateTime: request.dateTime,
      duration: request.duration,
      status: 'pending',
      notes: request.notes,
      createdAt: new Date()
    }

    // Save to database
    await DatabaseService.saveBooking(booking)

    // Send confirmation notifications
    await this.sendBookingConfirmation(booking)

    return booking
  }

  static async getBooking(id: string): Promise<Booking | null> {
    return await DatabaseService.getBooking(id)
  }

  static async getChatbotBookings(chatbotId: string): Promise<Booking[]> {
    return await DatabaseService.getChatbotBookings(chatbotId)
  }

  static async updateBookingStatus(
    id: string,
    status: Booking['status'],
    notes?: string
  ): Promise<Booking> {
    const booking = await this.getBooking(id)
    if (!booking) {
      throw new Error('Booking not found')
    }

    const updatedBooking = await DatabaseService.updateBooking(id, {
      status,
      notes: notes || booking.notes
    })

    // Send status update notification
    await this.sendStatusUpdateNotification(updatedBooking)

    return updatedBooking
  }

  static async cancelBooking(id: string, reason?: string): Promise<Booking> {
    return await this.updateBookingStatus(id, 'cancelled', reason)
  }

  static async confirmBooking(id: string): Promise<Booking> {
    return await this.updateBookingStatus(id, 'confirmed')
  }

  static async completeBooking(id: string, notes?: string): Promise<Booking> {
    return await this.updateBookingStatus(id, 'completed', notes)
  }

  static async getAvailableSlots(
    chatbotId: string,
    date: Date,
    service?: string
  ): Promise<BookingSlot[]> {
    const chatbot = await DatabaseService.getChatbot(chatbotId)
    if (!chatbot) {
      throw new Error('Chatbot not found')
    }

    const bookingSettings = await this.getBookingSettings(chatbotId)
    if (!bookingSettings) {
      throw new Error('Booking settings not configured')
    }

    // Get existing bookings for the date
    const existingBookings = await this.getBookingsForDate(chatbotId, date)

    // Generate available slots
    const slots: BookingSlot[] = []
    const dayOfWeek = date.getDay()

    // Check if the day is a working day
    if (!bookingSettings.workingDays.includes(dayOfWeek)) {
      return slots
    }

    // Parse working hours
    const [startHour, startMinute] = bookingSettings.workingHours.start.split(':').map(Number)
    const [endHour, endMinute] = bookingSettings.workingHours.end.split(':').map(Number)

    const startTime = new Date(date)
    startTime.setHours(startHour, startMinute, 0, 0)

    const endTime = new Date(date)
    endTime.setHours(endHour, endMinute, 0, 0)

    // Generate slots
    let currentTime = new Date(startTime)
    while (currentTime < endTime) {
      const slotEnd = new Date(currentTime.getTime() + bookingSettings.slotDuration * 60000)
      
      if (slotEnd <= endTime) {
        const isAvailable = await this.isSlotAvailable(
          chatbotId,
          currentTime,
          bookingSettings.slotDuration
        )

        slots.push({
          startTime: new Date(currentTime),
          endTime: slotEnd,
          available: isAvailable,
          service
        })
      }

      currentTime = new Date(currentTime.getTime() + bookingSettings.slotDuration * 60000)
    }

    return slots
  }

  static async isSlotAvailable(
    chatbotId: string,
    dateTime: Date,
    duration: number
  ): Promise<boolean> {
    const bookingSettings = await this.getBookingSettings(chatbotId)
    if (!bookingSettings) {
      return false
    }

    // Check if the slot is within advance booking limits
    const now = new Date()
    const minAdvance = new Date(now.getTime() + bookingSettings.minAdvanceBooking * 60 * 60 * 1000)
    const maxAdvance = new Date(now.getTime() + bookingSettings.maxAdvanceBooking * 24 * 60 * 60 * 1000)

    if (dateTime < minAdvance || dateTime > maxAdvance) {
      return false
    }

    // Check if it's a working day
    const dayOfWeek = dateTime.getDay()
    if (!bookingSettings.workingDays.includes(dayOfWeek)) {
      return false
    }

    // Check if it's within working hours
    const timeString = dateTime.toTimeString().substring(0, 5)
    if (timeString < bookingSettings.workingHours.start || timeString > bookingSettings.workingHours.end) {
      return false
    }

    // Check for conflicts with existing bookings
    const conflicts = await this.checkBookingConflicts(chatbotId, dateTime, duration)
    return conflicts.length === 0
  }

  private static async checkBookingConflicts(
    chatbotId: string,
    dateTime: Date,
    duration: number
  ): Promise<Booking[]> {
    const bookingSettings = await this.getBookingSettings(chatbotId)
    const bufferTime = bookingSettings?.bufferTime || 0

    const startTime = new Date(dateTime.getTime() - bufferTime * 60000)
    const endTime = new Date(dateTime.getTime() + (duration + bufferTime) * 60000)

    const allBookings = await DatabaseService.getChatbotBookings(chatbotId)
    
    return allBookings.filter(booking => {
      if (booking.status === 'cancelled') return false
      
      const bookingStart = new Date(booking.dateTime)
      const bookingEnd = new Date(booking.dateTime.getTime() + booking.duration * 60000)

      return (
        (startTime < bookingEnd && endTime > bookingStart) ||
        (bookingStart < endTime && bookingEnd > startTime)
      )
    })
  }

  private static async getBookingsForDate(chatbotId: string, date: Date): Promise<Booking[]> {
    const startOfDay = new Date(date)
    startOfDay.setHours(0, 0, 0, 0)

    const endOfDay = new Date(date)
    endOfDay.setHours(23, 59, 59, 999)

    const allBookings = await DatabaseService.getChatbotBookings(chatbotId)
    
    return allBookings.filter(booking => {
      const bookingDate = new Date(booking.dateTime)
      return bookingDate >= startOfDay && bookingDate <= endOfDay
    })
  }

  static async getBookingSettings(chatbotId: string): Promise<BookingSettings | null> {
    // This would typically be stored in the database
    return await DatabaseService.getBookingSettings(chatbotId)
  }

  static async updateBookingSettings(
    chatbotId: string,
    settings: Partial<BookingSettings>
  ): Promise<BookingSettings> {
    return await DatabaseService.updateBookingSettings(chatbotId, settings)
  }

  private static async sendBookingConfirmation(booking: Booking): Promise<void> {
    try {
      await NotificationService.sendBookingConfirmation({
        to: booking.customerEmail,
        booking,
        template: 'booking-confirmation'
      })
    } catch (error) {
      console.error('Failed to send booking confirmation:', error)
    }
  }

  private static async sendStatusUpdateNotification(booking: Booking): Promise<void> {
    try {
      await NotificationService.sendBookingStatusUpdate({
        to: booking.customerEmail,
        booking,
        template: 'booking-status-update'
      })
    } catch (error) {
      console.error('Failed to send status update notification:', error)
    }
  }

  static async getBookingAnalytics(chatbotId: string): Promise<BookingAnalytics> {
    const bookings = await this.getChatbotBookings(chatbotId)
    const now = new Date()
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    const recentBookings = bookings.filter(b => new Date(b.createdAt) >= monthAgo)
    const confirmedBookings = bookings.filter(b => b.status === 'confirmed')
    const cancelledBookings = bookings.filter(b => b.status === 'cancelled')

    return {
      totalBookings: bookings.length,
      recentBookings: recentBookings.length,
      confirmedBookings: confirmedBookings.length,
      cancelledBookings: cancelledBookings.length,
      confirmationRate: bookings.length > 0 ? (confirmedBookings.length / bookings.length) * 100 : 0,
      cancellationRate: bookings.length > 0 ? (cancelledBookings.length / bookings.length) * 100 : 0,
      popularServices: this.getPopularServices(bookings),
      busyTimeSlots: this.getBusyTimeSlots(bookings)
    }
  }

  private static getPopularServices(bookings: Booking[]): { service: string; count: number }[] {
    const serviceCounts: { [key: string]: number } = {}
    
    bookings.forEach(booking => {
      serviceCounts[booking.service] = (serviceCounts[booking.service] || 0) + 1
    })

    return Object.entries(serviceCounts)
      .map(([service, count]) => ({ service, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10)
  }

  private static getBusyTimeSlots(bookings: Booking[]): { hour: number; count: number }[] {
    const hourCounts: { [key: number]: number } = {}
    
    bookings.forEach(booking => {
      const hour = new Date(booking.dateTime).getHours()
      hourCounts[hour] = (hourCounts[hour] || 0) + 1
    })

    return Object.entries(hourCounts)
      .map(([hour, count]) => ({ hour: parseInt(hour), count }))
      .sort((a, b) => b.count - a.count)
  }
}

export interface BookingAnalytics {
  totalBookings: number
  recentBookings: number
  confirmedBookings: number
  cancelledBookings: number
  confirmationRate: number
  cancellationRate: number
  popularServices: { service: string; count: number }[]
  busyTimeSlots: { hour: number; count: number }[]
} 