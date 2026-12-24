import { Building2Icon } from 'lucide-react'

import { ManagerHostelRooms } from '@/components/dashboard/manager-hostel-rooms'
import { ButtonLink } from '@/components/shared/button-link'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { getHostelById, getHostelRooms } from '@/service/hostelService'

export const dynamic = 'force-dynamic'

export default async function ManagerHostelRoomsPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const [hostelRes, roomsRes] = await Promise.all([
    getHostelById(id),
    getHostelRooms(id),
  ])

  if (!hostelRes.success || !hostelRes.data) {
    return (
      <Empty className="border border-dashed border-border bg-card/50 py-16">
        <EmptyHeader>
          <EmptyMedia variant="icon"><Building2Icon /></EmptyMedia>
          <EmptyTitle className="font-display text-lg">Hostel not found</EmptyTitle>
          <EmptyDescription>It may have been deleted or belongs to another manager.</EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <ButtonLink href="/dashboard/manager/hostels">Back to my hostels</ButtonLink>
        </EmptyContent>
      </Empty>
    )
  }

  return <ManagerHostelRooms hostel={hostelRes.data} rooms={roomsRes.data ?? []} />
}
