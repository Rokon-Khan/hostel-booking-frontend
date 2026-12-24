import { AdminPaymentsClient } from '@/components/dashboard/admin-payments-client'
import { getAdminPayments } from '@/service/adminService'

export const dynamic = 'force-dynamic'

export default async function AdminPaymentsPage() {
  const res = await getAdminPayments({ limit: 50 })
  return (
    <AdminPaymentsClient
      data={
        res.data ?? {
          payments: [],
          summary: { collected: 0, succeededCount: 0, refunded: 0, refundedCount: 0, totalRecords: 0 },
        }
      }
    />
  )
}
