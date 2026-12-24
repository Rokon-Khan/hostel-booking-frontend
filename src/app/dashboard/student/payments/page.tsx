import { StudentPaymentsClient } from '@/components/dashboard/student-payments-client'
import { getMyPayments } from '@/service/paymentService'

export const dynamic = 'force-dynamic'

export default async function StudentPaymentsPage() {
  const res = await getMyPayments()
  return <StudentPaymentsClient payments={res.data ?? []} />
}
