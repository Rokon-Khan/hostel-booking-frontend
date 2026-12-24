import { StudentPaymentsClient } from '@/components/dashboard/student-payments-client'
import { getMyPayments } from '@/service/paymentService'

export const dynamic = 'force-dynamic'

export default async function StudentPaymentsPage({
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

  const res = await getMyPayments({
    search,
    status,
    dateFrom,
    dateTo,
    page,
    limit: 10,
  })

  return (
    <StudentPaymentsClient
      data={
        res.data ?? {
          payments: [],
          summary: {
            totalPaid: 0,
            succeededCount: 0,
            totalRefunded: 0,
            refundedCount: 0,
            totalAttempts: 0,
          },
        }
      }
      meta={res.meta ?? { page, limit: 10, total: 0, totalPages: 1, hasPrevPage: false, hasNextPage: false }}
    />
  )
}
