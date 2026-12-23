import type { Metadata } from 'next'

import { HostelDetail } from '@/components/hostels/hostel-detail'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { createSeedData } from '@/lib/mock-data'

type Params = Promise<{ id: string }>

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params
  const hostel = createSeedData().hostels.find((item) => item.id === id && item.isPublished)
  if (!hostel) return { title: 'Hostel not found' }
  return {
    title: hostel.name,
    description: `${hostel.name} in ${hostel.area}, ${hostel.city}. See rooms, live seat availability and rent before you apply.`,
  }
}

export default async function HostelDetailPage({ params }: { params: Params }) {
  const { id } = await params

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main id="main" className="flex-1">
        <HostelDetail hostelId={id} />
      </main>
      <SiteFooter />
    </div>
  )
}
