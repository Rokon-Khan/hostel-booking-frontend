import { AdminBookingsClient } from '@/components/dashboard/admin-bookings-client'
import { getAdminBookings } from '@/service/adminService'

export const dynamic = 'force-dynamic'

export default async function AdminBookingsPage() {
  const res = await getAdminBookings({ limit: 50 })
  return <AdminBookingsClient bookings={res.data ?? []} />
}
