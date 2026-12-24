import type { Metadata } from 'next'
import { MapPinIcon } from 'lucide-react'

import { HostelDetail } from '@/components/hostels/hostel-detail'
import { ButtonLink } from '@/components/shared/button-link'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { getSessionUser } from '@/lib/auth'
import { isActiveBookingInHostel } from '@/lib/booking-helpers'
import { getMyBookings } from '@/service/bookingService'
import { getHostelById, getHostelRooms } from '@/service/hostelService'
import { getHostelReviews } from '@/service/reviewService'

export const dynamic = 'force-dynamic'

type Params = Promise<{ id: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params
  const res = await getHostelById(id)
  if (!res.success || !res.data) return { title: 'Hostel not found' }
  return {
    title: res.data.name,
    description: `${res.data.name} in ${res.data.area}, ${res.data.city}. Live seat availability and rent.`,
  }
}

export default async function HostelDetailPage({ params }: { params: Params }) {
  const { id } = await params
  const [hostelRes, roomsRes, reviewsRes, user] = await Promise.all([
    getHostelById(id),
    getHostelRooms(id),
    getHostelReviews(id),
    getSessionUser(),
  ])

  let activeBooking = null
  let canReview = false
  if (user?.role === 'STUDENT') {
    const bookingsRes = await getMyBookings({ limit: 50 })
    const myBookings = bookingsRes.data ?? []
    activeBooking =
      myBookings.find((b) => isActiveBookingInHostel(b, id)) ?? null
    canReview = myBookings.some(
      (b) =>
        ['PAID', 'COMPLETED'].includes(b.status) &&
        b.seat?.room?.hostelId === id,
    )
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main id="main" className="flex-1">
        {hostelRes.success && hostelRes.data ? (
          <HostelDetail
            hostel={hostelRes.data}
            rooms={roomsRes.data ?? []}
            reviews={
              reviewsRes.data ?? {
                reviews: [],
                summary: { average: 0, count: 0, distribution: [] },
              }
            }
            activeBooking={activeBooking}
            canReview={canReview}
          />
        ) : (
          <div className="mx-auto w-full max-w-3xl px-4 py-20 sm:px-6">
            <Empty className="border border-dashed border-border bg-card/50 py-16">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <MapPinIcon />
                </EmptyMedia>
                <EmptyTitle className="font-display text-xl">This hostel is not available</EmptyTitle>
                <EmptyDescription>
                  It may have been unpublished or removed by its manager.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <ButtonLink href="/hostels">Browse hostels</ButtonLink>
              </EmptyContent>
            </Empty>
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  )
}
