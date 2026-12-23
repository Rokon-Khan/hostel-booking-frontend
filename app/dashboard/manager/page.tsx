'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  Building2Icon,
  CheckIcon,
  ClipboardListIcon,
  DoorOpenIcon,
  ExternalLinkIcon,
  WalletIcon,
  XIcon,
} from 'lucide-react'

import { PageHeader } from '@/components/dashboard/page-header'
import { RejectDialog } from '@/components/dashboard/reject-dialog'
import { RevenueChart } from '@/components/dashboard/charts'
import { StatCard } from '@/components/dashboard/stat-card'
import { useAppStore } from '@/components/providers/app-store'
import { StatusBadge } from '@/components/shared/status-badge'
import { UserAvatar } from '@/components/shared/user-avatar'
import { Button } from '@/components/ui/button'
import { formatDate, formatTaka, timeAgo } from '@/lib/format'
import {
  bookingDetails,
  managerBookingIds,
  managerHostels,
  hostelOccupancy,
  revenueByMonth,
  sumPaidAmount,
} from '@/lib/selectors'
import { ButtonLink } from '@/components/shared/button-link'

export default function ManagerOverviewPage() {
  const { state, currentUser, actions } = useAppStore()
  const [rejectId, setRejectId] = React.useState<string | null>(null)

  if (!currentUser) return null

  const hostels = managerHostels(state, currentUser.id)
  const hostelIds = new Set(hostels.map((hostel) => hostel.id))
  const bookingIds = managerBookingIds(state, currentUser.id)

  const bookings = state.bookings.filter((booking) => bookingIds.has(booking.id))
  const pending = bookings
    .filter((booking) => booking.status === 'PENDING')
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
  const paidBookings = bookings.filter((booking) => booking.status === 'PAID')

  const totals = hostels.reduce(
    (accumulator, hostel) => {
      const occupancy = hostelOccupancy(state, hostel.id)
      return {
        seats: accumulator.seats + occupancy.totalSeats,
        occupied: accumulator.occupied + occupancy.occupied + occupancy.held,
      }
    },
    { seats: 0, occupied: 0 },
  )
  const occupancyRate = totals.seats ? Math.round((totals.occupied / totals.seats) * 100) : 0

  const revenue = sumPaidAmount(state.payments, bookingIds)
  const chartData = revenueByMonth(state.payments, bookingIds, 6)
  const publishedCount = hostels.filter((hostel) => hostel.isPublished).length
  const firstName = currentUser.name.split(' ')[0]

  return (
    <>
      <PageHeader
        eyebrow="Manager dashboard"
        title={`Good to see you, ${firstName}.`}
        description="Answer applications fast, keep seats filled and watch the rent come in."
        actions={
          <>
            <ButtonLink variant="outline" className="rounded-xl" href="/dashboard/manager/bookings">
              <ClipboardListIcon data-icon="inline-start" />
              All applications</ButtonLink>
            <ButtonLink className="rounded-xl" href="/dashboard/manager/hostels">
              <Building2Icon data-icon="inline-start" />
              Manage hostels</ButtonLink>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Pending applications"
          value={pending.length}
          hint={pending.length ? `Oldest waited ${timeAgo(pending[0].createdAt)}` : 'Inbox is clear'}
          icon={ClipboardListIcon}
          tone={pending.length ? 'saffron' : 'primary'}
        />
        <StatCard
          label="Seats filled"
          value={`${totals.occupied}/${totals.seats}`}
          hint={`${occupancyRate}% of seats occupied or on hold`}
          icon={DoorOpenIcon}
          tone="info"
        />
        <StatCard
          label="Revenue collected"
          value={formatTaka(revenue)}
          hint={`${paidBookings.length} paid stays across your hostels`}
          icon={WalletIcon}
          tone="success"
        />
        <StatCard
          label="Hostels"
          value={hostels.length}
          hint={`${publishedCount} published · ${hostels.length - publishedCount} in draft`}
          icon={Building2Icon}
          tone="primary"
        />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        <section className="rounded-2xl bg-card ring-1 ring-foreground/10">
          <div className="flex items-center justify-between gap-3 p-4 sm:px-5">
            <div>
              <h2 className="font-display text-lg font-semibold">Waiting for your decision</h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Approve to give the student 48 hours to pay, or reject with a reason.
              </p>
            </div>
            <ButtonLink variant="ghost" size="sm" href="/dashboard/manager/bookings">
              View all</ButtonLink>
          </div>

          {pending.length === 0 ? (
            <p className="px-5 pb-6 text-sm text-muted-foreground">
              No pending applications right now. New requests will appear here immediately.
            </p>
          ) : (
            <ul className="divide-y divide-border/70 border-t border-border/70">
              {pending.slice(0, 4).map((booking) => {
                const info = bookingDetails(state, booking.id)
                return (
                  <li key={booking.id} className="flex flex-col gap-3 p-4 sm:px-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <UserAvatar name={info?.student?.name ?? 'Student'} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold">
                            {info?.student?.name ?? 'Student'}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {info?.student?.university ?? 'University not set'} · applied{' '}
                            {timeAgo(booking.createdAt)}
                          </p>
                        </div>
                      </div>
                      <p className="font-display text-lg leading-none font-semibold">
                        {formatTaka(booking.totalAmount)}
                      </p>
                    </div>

                    <div className="rounded-xl bg-muted/50 px-3 py-2 text-xs sm:text-sm">
                      <span className="font-medium">{info?.hostel?.name}</span> · Room{' '}
                      {info?.room?.roomNumber} · Seat {info?.seat?.label} · move-in{' '}
                      {formatDate(booking.startDate)} · {booking.months} month
                      {booking.months === 1 ? '' : 's'}
                    </div>

                    {booking.note && (
                      <p className="text-sm/relaxed text-muted-foreground">&ldquo;{booking.note}&rdquo;</p>
                    )}

                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        className="rounded-lg"
                        onClick={() => actions.approveBooking(booking.id)}
                      >
                        <CheckIcon data-icon="inline-start" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => setRejectId(booking.id)}
                      >
                        <XIcon data-icon="inline-start" />
                        Reject
                      </Button>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <div className="flex flex-col gap-5">
          <section className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
            <div className="flex items-baseline justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-semibold">Revenue · last 6 months</h2>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Confirmed by Stripe webhook, not by page visits.
                </p>
              </div>
            </div>
            <div className="mt-3">
              <RevenueChart data={chartData} />
            </div>
          </section>

          <section className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold">Occupancy by hostel</h2>
              <ButtonLink variant="ghost" size="sm" href="/dashboard/manager/hostels">
                Manage</ButtonLink>
            </div>
            <ul className="mt-3 flex flex-col gap-4">
              {hostels.map((hostel) => {
                const occupancy = hostelOccupancy(state, hostel.id)
                return (
                  <li key={hostel.id} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <Link
                        href={`/dashboard/manager/hostels/${hostel.id}`}
                        className="flex min-w-0 items-center gap-2 text-sm font-medium hover:text-primary"
                      >
                        <span className="relative size-7 shrink-0 overflow-hidden rounded-md bg-muted">
                          {hostel.imageUrl && (
                            <Image src={hostel.imageUrl} alt="" fill sizes="28px" className="object-cover" />
                          )}
                        </span>
                        <span className="truncate">{hostel.name}</span>
                        {!hostel.isPublished && (
                          <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[0.65rem] font-medium text-muted-foreground">
                            Draft
                          </span>
                        )}
                      </Link>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {occupancy.occupied + occupancy.held}/{occupancy.totalSeats} seats
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary transition-all"
                        style={{ width: `${occupancy.occupancyRate}%` }}
                      />
                    </div>
                  </li>
                )
              })}
              {hostels.length === 0 && (
                <li className="text-sm text-muted-foreground">
                  You do not manage any hostels yet.
                </li>
              )}
            </ul>
          </section>

          <ButtonLink variant="outline" className="w-full justify-between rounded-2xl bg-card px-4 py-6" href="/hostels">
            <span className="text-left">
              <span className="block text-sm font-medium">See how students view your listings</span>
              <span className="block text-xs font-normal text-muted-foreground">
                Public browse page, same data
              </span>
            </span>
            <ExternalLinkIcon className="size-4 text-muted-foreground" /></ButtonLink>
        </div>
      </div>

      <RejectDialog
        bookingId={rejectId}
        open={rejectId !== null}
        onOpenChange={(open) => !open && setRejectId(null)}
      />
    </>
  )
}
