import { ManagerBookingsClient } from '@/components/dashboard/manager-bookings-client'
import { getManagerBookings } from '@/service/bookingService'

export const dynamic = 'force-dynamic'

export default async function ManagerApplicationsPage() {
  const res = await getManagerBookings({ limit: 50 })
  return <ManagerBookingsClient bookings={res.data ?? []} />
}
