import Image from 'next/image'
import { ArrowRightIcon, BadgeCheckIcon, SearchIcon, ShieldCheckIcon, TimerIcon } from 'lucide-react'

import { HeroSeatCard } from '@/components/home/hero-seat-card'
import { Button } from '@/components/ui/button'
import { cityOptions } from '@/lib/format'
import type { SeedData } from '@/lib/types'

export function Hero({ state }: { state: SeedData }) {
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="grid-paper absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_68%)]" />
      </div>

      <div className="mx-auto grid w-full max-w-6xl gap-14 px-4 pt-12 pb-14 sm:px-6 lg:grid-cols-[1.04fr_0.96fr] lg:items-center lg:gap-12 lg:pt-20 lg:pb-20">
        <div className="flex flex-col gap-7">
          <p className="animate-rise inline-flex w-fit items-center gap-2 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold tracking-wide text-secondary-foreground">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden />
            VERIFIED STUDENT HOSTELS · JASHORE · KHULNA · DHAKA
          </p>

          <h1 className="animate-rise font-display text-[2.65rem] leading-[1.02] font-semibold tracking-[-0.025em] text-balance [animation-delay:60ms] sm:text-[3.6rem] lg:text-[4rem]">
            A good seat, booked{' '}
            <span className="text-primary">before the queue starts.</span>
          </h1>

          <p className="animate-rise max-w-lg text-base/relaxed text-muted-foreground [animation-delay:120ms] sm:text-lg/relaxed">
            See every bed before you apply. Your hostel manager approves the request, then you pay
            securely within 48 hours — no phone calls, no cash in the dark.
          </p>

          <form
            action="/hostels"
            method="get"
            className="animate-rise rounded-2xl bg-card p-2 shadow-lg shadow-foreground/6 ring-1 ring-foreground/10 [animation-delay:180ms]"
          >
            <div className="flex items-center gap-2 px-3">
              <SearchIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
              <label htmlFor="hero-search" className="sr-only">
                Search hostels
              </label>
              <input
                id="hero-search"
                name="search"
                type="search"
                placeholder="Search by hostel, area or city"
                className="h-11 w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
              />
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-1 border-t border-border/70 pt-1 sm:flex-nowrap">
              <label htmlFor="hero-city" className="sr-only">
                City
              </label>
              <select
                id="hero-city"
                name="city"
                defaultValue=""
                className="h-11 min-w-0 flex-1 rounded-xl bg-transparent px-3 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:w-32 sm:flex-none"
              >
                <option value="">All cities</option>
                {cityOptions.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
              <label htmlFor="hero-gender" className="sr-only">
                Hostel type
              </label>
              <select
                id="hero-gender"
                name="gender"
                defaultValue=""
                className="h-11 min-w-0 flex-1 rounded-xl bg-transparent px-3 text-sm font-medium outline-none focus-visible:ring-3 focus-visible:ring-ring/50 sm:w-24 sm:flex-none"
              >
                <option value="">Any</option>
                <option value="MALE">Boys</option>
                <option value="FEMALE">Girls</option>
              </select>
              <Button
                type="submit"
                size="lg"
                className="h-11 w-full rounded-xl px-5 text-sm sm:ml-auto sm:w-auto"
              >
                Search seats
                <ArrowRightIcon data-icon="inline-end" />
              </Button>
            </div>
          </form>

          <ul className="animate-rise flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground [animation-delay:240ms]">
            <li className="flex items-center gap-2">
              <BadgeCheckIcon className="size-4 text-primary" aria-hidden />
              Verified hostels
            </li>
            <li className="flex items-center gap-2">
              <ShieldCheckIcon className="size-4 text-primary" aria-hidden />
              Pay only after approval
            </li>
            <li className="flex items-center gap-2">
              <TimerIcon className="size-4 text-primary" aria-hidden />
              48-hour payment window
            </li>
          </ul>
        </div>

        <div className="relative animate-rise pb-12 [animation-delay:160ms]">
          <div className="relative ml-auto aspect-[5/4] w-full max-w-[29rem] overflow-hidden rounded-[2rem] bg-muted shadow-2xl shadow-foreground/15 ring-1 ring-foreground/10 sm:aspect-[4/4.4]">
            <Image
              src="/images/hostels/green-acre.jpg"
              alt="The leafy courtyard of Green Acre Boys' Hostel in Chachra, Jashore"
              fill
              priority
              sizes="(min-width: 1024px) 460px, (min-width: 640px) 70vw, 100vw"
              className="object-cover"
            />
            <div className="absolute inset-x-0 top-0 flex justify-start p-4">
              <p className="rounded-full bg-background/90 px-3 py-1.5 text-xs font-medium text-foreground shadow-sm backdrop-blur">
                Green Acre Boys&apos; Hostel · Chachra, Jashore
              </p>
            </div>
          </div>
          <div className="absolute -bottom-0 left-0 w-full max-w-[19rem] sm:left-2">
            <HeroSeatCard state={state} />
          </div>
        </div>
      </div>
    </section>
  )
}

export function StatsBand({ state }: { state: SeedData }) {
  const published = state.hostels.filter((hostel) => hostel.isPublished && !hostel.deletedAt)
  const publishedIds = new Set(published.map((hostel) => hostel.id))
  const roomIds = new Set(
    state.rooms.filter((room) => publishedIds.has(room.hostelId) && !room.deletedAt).map((room) => room.id),
  )
  const seats = state.seats.filter((seat) => roomIds.has(seat.roomId) && seat.isActive).length
  const cities = new Set(published.map((hostel) => hostel.city)).size
  const ratings = state.reviews
    .filter((review) => publishedIds.has(review.hostelId))
    .map((review) => review.rating)
  const avgRating = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0
  const students = state.users.filter((user) => user.role === 'STUDENT' && user.status === 'ACTIVE').length

  const items = [
    { value: String(published.length), label: 'hostels across 3 cities' },
    { value: String(seats), label: 'beds mapped seat by seat' },
    { value: String(students), label: 'students with accounts' },
    { value: avgRating ? avgRating.toFixed(1) : '—', label: `average rating from ${ratings.length} reviews` },
  ]

  return (
    <section aria-label="Thikana in numbers" className="border-y border-border/70 bg-card/60">
      <dl className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-x-6 gap-y-8 px-4 py-10 sm:px-6 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col gap-1">
            <dt className="sr-only">{item.label}</dt>
            <dd className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
              {item.value}
            </dd>
            <dd className="text-sm text-muted-foreground">{item.label}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
