import { ManagerBookingsClient } from '@/components/dashboard/manager-bookings-client'
import { getManagerBookings } from '@/service/bookingService'

export const dynamic = 'force-dynamic'

export default async function ManagerApplicationsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  const search = typeof sp.search === 'string' ? sp.search : undefined
  const status = typeof sp.status === 'string' && sp.status !== 'all' ? sp.status : undefined
  const dateFrom = typeof sp.dateFrom === 'string' ? sp.dateFrom : undefined
  const dateTo = typeof sp.dateTo === 'string' ? sp.dateTo : undefined
  const page = Number(sp.page) > 0 ? Number(sp.page) : 1

  const res = await getManagerBookings({
    search,
    status,
    dateFrom,
    dateTo,
    page,
    limit: 10,
  })

  return (
    <ManagerBookingsClient
      bookings={res.data ?? []}
      meta={res.meta ?? { page, limit: 10, total: 0, totalPages: 1, hasPrevPage: false, hasNextPage: false }}
    />
  )
}
