import { requireAdmin } from '@/lib/auth-admin'
import { Metadata } from 'next'
import Link from 'next/link'
import { LogOut, Bot, Database, Settings, BarChart, Code } from 'lucide-react'
import { Button } from '@/components/ui/button'

export const metadata: Metadata = {
  title: 'Admin Dashboard - EasyChat',
  description: 'Admin dashboard for managing chatbots',
}

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await requireAdmin()

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-64 bg-white shadow-lg">
        <div className="p-6">
          <h2 className="text-2xl font-bold text-gray-800">EasyChat Admin</h2>
          <p className="text-sm text-gray-600 mt-1">Welcome, {session.user.name || session.user.email}</p>
        </div>
        
        <nav className="mt-6">
          <Link href="/admin" className="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-100 hover:text-gray-900">
            <Bot className="h-5 w-5 mr-3" />
            Chatbots
          </Link>
          <Link href="/admin/knowledge" className="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-100 hover:text-gray-900">
            <Database className="h-5 w-5 mr-3" />
            Knowledge Base
          </Link>
          <Link href="/admin/analytics" className="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-100 hover:text-gray-900">
            <BarChart className="h-5 w-5 mr-3" />
            Analytics
          </Link>
          <Link href="/admin/widgets" className="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-100 hover:text-gray-900">
            <Code className="h-5 w-5 mr-3" />
            Widget Codes
          </Link>
          <Link href="/admin/settings" className="flex items-center px-6 py-3 text-gray-700 hover:bg-gray-100 hover:text-gray-900">
            <Settings className="h-5 w-5 mr-3" />
            Settings
          </Link>
        </nav>
        
        <div className="absolute bottom-0 w-64 p-6">
          <form action="/api/auth/signout" method="POST">
            <Button variant="outline" className="w-full" type="submit">
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </form>
        </div>
      </div>
      
      {/* Main content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-8">
          {children}
        </div>
      </div>
    </div>
  )
}