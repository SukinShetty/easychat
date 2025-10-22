import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { authOptions } from './auth'

export async function requireAdmin() {
  const session = await getServerSession(authOptions)
  
  if (!session || session.user.role !== 'admin') {
    redirect('/admin/login')
  }
  
  return session
}

export async function isAdmin() {
  const session = await getServerSession(authOptions)
  return session?.user?.role === 'admin'
}

// Admin middleware for API routes
export async function withAdmin(handler: Function) {
  return async (req: Request, ...args: any[]) => {
    const session = await getServerSession(authOptions)
    
    if (!session || session.user.role !== 'admin') {
      return new Response(
        JSON.stringify({ error: 'Unauthorized - Admin access required' }),
        { status: 401, headers: { 'Content-Type': 'application/json' } }
      )
    }
    
    return handler(req, ...args)
  }
}