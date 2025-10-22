import { NextRequest, NextResponse } from 'next/server'
import { agnoService } from '@/lib/services/agno-service'

export async function GET(request: NextRequest) {
  try {
    const healthStatus = await agnoService.healthCheck()
    return NextResponse.json(healthStatus)
  } catch (error) {
    return NextResponse.json(
      { 
        status: 'unhealthy', 
        error: error.message,
        timestamp: new Date().toISOString()
      },
      { status: 503 }
    )
  }
}