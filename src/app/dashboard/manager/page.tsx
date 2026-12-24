import { redirect } from 'next/navigation'

import { ManagerOverviewClient } from '@/components/dashboard/manager-overview-client'
import { getSessionUser } from '@/lib/auth'
import { getManagerBookings } from '@/service/bookingService'
import { getManagerStats } from '@/service/dashboardService'

export const dynamic = 'force-dynamic'

export default async function ManagerOverviewPage() {
  const user = await getSessionUser()
  if (!user) redirect('/login?redirect=/dashboard/manager')

  const [statsRes, pendingRes] = await Promise.all([
    getManagerStats(),
    getManagerBookings({ status: 'PENDING', limit: 6 }),
  ])

  const stats = statsRes.data ?? {
    pendingRequests: 0,
    paidStays: 0,
    hostels: { total: 0, published: 0, draft: 0 },
    seats: { total: 0, filled: 0, occupancyRate: 0 },
    revenue: { collected: 0, monthly: [] },
    hostelOccupancy: [],
  }

  return <ManagerOverviewClient user={user} stats={stats} pending={pendingRes.data ?? []} />
}
