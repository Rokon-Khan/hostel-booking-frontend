import { redirect } from 'next/navigation'

import { StudentOverviewClient } from '@/components/dashboard/student-overview-client'
import { getSessionUser } from '@/lib/auth'
import { getMyBookings } from '@/service/bookingService'
import { getStudentStats } from '@/service/dashboardService'
import { getPublicHostels } from '@/service/hostelService'

export const dynamic = 'force-dynamic'

export default async function StudentOverviewPage() {
  const user = await getSessionUser()
  if (!user) redirect('/login?redirect=/dashboard/student')

  const [statsRes, bookingsRes, hostelsRes] = await Promise.all([
    getStudentStats(),
    getMyBookings(),
    getPublicHostels({
      gender: user.gender ?? undefined,
      limit: 3,
      sort: 'rating',
    }),
  ])

  const stats = statsRes.data ?? {
    totalBookings: 0,
    pendingCount: 0,
    approvedDue: null,
    activeBooking: null,
    totalPaid: 0,
    succeededPaymentsCount: 0,
  }

  return (
    <StudentOverviewClient
      user={user}
      stats={stats}
      bookings={bookingsRes.data ?? []}
      recommended={hostelsRes.data ?? []}
    />
  )
}
