import type { Metadata } from 'next'

import { ManagerHostelRooms } from '@/components/dashboard/manager-hostel-rooms'

export const metadata: Metadata = {
  title: 'Rooms & seats',
}

export default async function ManagerHostelRoomsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <ManagerHostelRooms hostelId={id} />
}
