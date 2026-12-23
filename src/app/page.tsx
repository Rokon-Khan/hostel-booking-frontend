import Link from 'next/link'
import { ArrowRightIcon } from 'lucide-react'

import { Hero, StatsBand } from '@/components/home/hero'
import { HowItWorks } from '@/components/home/how-it-works'
import { RoleDashboards } from '@/components/home/role-dashboards'
import { Testimonials } from '@/components/home/testimonials'
import { HostelCard } from '@/components/shared/hostel-card'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { Button } from '@/components/ui/button'
import { createSeedData } from '@/lib/mock-data'
import { publishedHostels } from '@/lib/selectors'
import { ButtonLink } from '@/components/shared/button-link'

const featuredIds = ['h-3', 'h-6', 'h-5']

export default function HomePage() {
  const state = createSeedData()
  const published = publishedHostels(state)
  const featured = featuredIds
    .map((id) => published.find((hostel) => hostel.id === id))
    .filter((hostel): hostel is NonNullable<typeof hostel> => Boolean(hostel))

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main id="main" className="flex-1">
        <Hero state={state} />
        <StatsBand state={state} />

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
                See all {published.length} hostels
                <ArrowRightIcon data-icon="inline-end" /></ButtonLink>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {featured.map((hostel, index) => (
                <HostelCard key={hostel.id} hostel={hostel} state={state} priority={index === 0} />
              ))}
            </div>
          </div>
        </section>

        <HowItWorks />
        <RoleDashboards />
        <Testimonials state={state} />

        <section className="pb-16 sm:pb-20">
          <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
            <div className="flex flex-col gap-6 rounded-[2rem] bg-secondary p-7 text-secondary-foreground sm:flex-row sm:items-center sm:justify-between sm:p-10">
              <div className="max-w-xl">
                <h2 className="font-display text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                  Have rooms to fill? Put every seat on the map.
                </h2>
                <p className="mt-2 text-sm/relaxed text-muted-foreground sm:text-base/relaxed">
                  Managers publish hostels, manage rooms and seats, and decide on applications from
                  one dashboard. New manager accounts are created by the Thikana admin team.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <ButtonLink size="lg" className="h-11 rounded-xl px-5" href="/hostels">
                  Find a seat</ButtonLink>
                <ButtonLink size="lg" variant="outline" className="h-11 rounded-xl px-5" href="/login?redirect=/dashboard/manager">
                  Manager sign in</ButtonLink>
              </div>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
