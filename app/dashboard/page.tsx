import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth-dev'
import { DashboardOverview } from '@/components/dashboard/overview'
import { DashboardStats } from '@/components/dashboard/stats'
import { RecentActivity } from '@/components/dashboard/recent-activity'
import { QuickActions } from '@/components/dashboard/quick-actions'

export default async function DashboardPage() {
  const session = await getServerSession(authOptions)
  
  if (!session) {
    return null
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Dashboard</h1>
        <QuickActions />
      </div>
      
      <DashboardStats userId={session.user.id} />
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <DashboardOverview userId={session.user.id} />
        </div>
        <div>
          <RecentActivity userId={session.user.id} />
        </div>
      </div>
    </div>
  )
} 