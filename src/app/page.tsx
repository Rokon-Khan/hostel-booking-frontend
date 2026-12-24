import { ArrowRightIcon } from 'lucide-react'

import { Hero, StatsBand } from '@/components/home/hero'
import { HowItWorks } from '@/components/home/how-it-works'
import { RoleDashboards } from '@/components/home/role-dashboards'
import { Testimonials } from '@/components/home/testimonials'
import { ButtonLink } from '@/components/shared/button-link'
import { HostelCard } from '@/components/shared/hostel-card'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { getPublicStats } from '@/service/dashboardService'
import { getHostelRooms, getPublicHostels } from '@/service/hostelService'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const [hostelsRes, statsRes] = await Promise.all([
    getPublicHostels({ limit: 3, sort: 'newest' }),
    getPublicStats(),
  ])

  const featured = hostelsRes.data ?? []
  const stats = statsRes.data ?? null
  const heroHostel = featured[0] ?? null
  const heroRoomsRes = heroHostel ? await getHostelRooms(heroHostel.id) : null
  const heroRoom = heroRoomsRes?.data?.[0] ?? null

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main id="main" className="flex-1">
        <Hero featuredHostel={heroHostel} featuredRoom={heroRoom} />
        <StatsBand stats={stats} />

        <section aria-labelledby="open-seats-heading" className="py-16 sm:py-20">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="flex max-w-xl flex-col gap-2">
                <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
                  Open right now
                </p>
                <h2
                  id="open-seats-heading"
                  className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
                >
                  Seats students are booking this week.
                </h2>
              </div>
              <ButtonLink variant="outline" href="/hostels">
                See all {stats?.hostelCount ?? featured.length} hostels
                <ArrowRightIcon data-icon="inline-end" />
              </ButtonLink>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {featured.map((hostel, index) => (
                <HostelCard key={hostel.id} hostel={hostel} priority={index === 0} />
              ))}
            </div>
          </div>
        </section>

        <HowItWorks />
        <RoleDashboards />
        <Testimonials reviews={stats?.featuredReviews ?? []} />

        <section className="pb-16 sm:pb-20">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col gap-6 rounded-[2rem] bg-secondary p-7 text-secondary-foreground sm:flex-row sm:items-center sm:justify-between sm:p-10">
              <div className="max-w-xl">
                <h2 className="font-display text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                  Have rooms to fill? Put every seat on the map.
                </h2>
                <p className="mt-2 text-sm/relaxed text-muted-foreground sm:text-base/relaxed">
                  Managers publish hostels, manage rooms and seats, and decide on applications from
                  one dashboard. Manager accounts are promoted by the Thikana admin team.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <ButtonLink size="lg" className="h-11 rounded-xl px-5" href="/hostels">
                  Find a seat
                </ButtonLink>
                <ButtonLink size="lg" variant="outline" className="h-11 rounded-xl px-5" href="/login?redirect=/dashboard/manager">
                  Manager sign in
                </ButtonLink>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
