import { StudentBookingsClient } from '@/components/dashboard/student-bookings-client'
import { getMyBookings } from '@/service/bookingService'

export const dynamic = 'force-dynamic'

export default async function StudentBookingsPage() {
  const res = await getMyBookings()
  return <StudentBookingsClient bookings={res.data ?? []} />
}
