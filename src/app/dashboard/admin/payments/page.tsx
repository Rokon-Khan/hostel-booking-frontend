import { AdminPaymentsClient } from '@/components/dashboard/admin-payments-client'
import { getAdminPayments } from '@/service/adminService'

export const dynamic = 'force-dynamic'

export default async function AdminPaymentsPage({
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

  const res = await getAdminPayments({
    search,
    status,
    dateFrom,
    dateTo,
    page,
    limit: 10,
  })

  return (
    <AdminPaymentsClient
      data={
        res.data ?? {
          payments: [],
          summary: { collected: 0, succeededCount: 0, refunded: 0, refundedCount: 0, totalRecords: 0 },
        }
      }
      meta={res.meta ?? { page, limit: 10, total: 0, totalPages: 1, hasPrevPage: false, hasNextPage: false }}
    />
  )
}
