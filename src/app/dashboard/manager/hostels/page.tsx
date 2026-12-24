import { ManagerHostelsClient } from '@/components/dashboard/manager-hostels-client'
import { getManagerHostels } from '@/service/hostelService'

export const dynamic = 'force-dynamic'

export default async function ManagerHostelsPage() {
  const res = await getManagerHostels()
  return <ManagerHostelsClient hostels={res.data ?? []} />
}
