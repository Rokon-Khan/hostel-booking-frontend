'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  CalendarCheckIcon,
  ChevronRightIcon,
  ClipboardListIcon,
  CreditCardIcon,
  InfoIcon,
  PartyPopperIcon,
  SearchIcon,
  ShieldCheckIcon,
  TimerIcon,
  WalletIcon,
} from 'lucide-react'

import { BookingDetailDialog } from '@/components/dashboard/booking-detail-dialog'
import { PageHeader } from '@/components/dashboard/page-header'
import { PayDialog } from '@/components/dashboard/pay-dialog'
import { StatCard } from '@/components/dashboard/stat-card'
import { ButtonLink } from '@/components/shared/button-link'
import { StatusBadge } from '@/components/shared/status-badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useMounted } from '@/hooks/use-mounted'
import { formatCountdown, formatDate, formatDateTime, formatTaka, safeImageUrl } from '@/lib/format'
import type { Booking, Hostel, StudentStats, User } from '@/lib/types'

export function StudentOverviewClient({
  user,
  stats,
  bookings,
  recommended,
}: {
  user: User
  stats: StudentStats
  bookings: Booking[]
  recommended: Hostel[]
}) {
  const [payBooking, setPayBooking] = React.useState<Booking | null>(null)
  const [detailBooking, setDetailBooking] = React.useState<Booking | null>(null)
  const mounted = useMounted()

  const active = stats.activeBooking
  const approvedDue = stats.approvedDue
  const activeHostel = active?.seat?.room?.hostel
  const activeImg = safeImageUrl(activeHostel?.imageUrl)

  const profileChecks = [
    { label: 'Full name', ok: user.fullName.trim().length > 1 },
    { label: 'Gender set (needed to apply)', ok: Boolean(user.gender) },
    { label: 'Phone number', ok: Boolean(user.phoneNumber) },
    { label: 'University', ok: Boolean(user.university) },
  ]

  return (
    <>
      <PageHeader
        eyebrow="Student dashboard"
        title={`Welcome back, ${user.fullName.split(' ')[0]}.`}
        description="Track your application, pay for an approved seat and keep your stay organised."
        actions={
          <ButtonLink className="rounded-xl" href="/hostels">
            <SearchIcon data-icon="inline-start" />
            Find a seat
          </ButtonLink>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Current booking"
          value={
            approvedDue
              ? 'Pay now'
              : active
                ? active.status === 'PENDING'
                  ? 'Pending'
                  : 'Active'
                : 'None'
          }
          hint={
            activeHostel
              ? `${activeHostel.name} · Seat ${active?.seat?.label}`
              : 'No active booking yet'
          }
          icon={CalendarCheckIcon}
          tone={active ? 'info' : 'primary'}
        />
        <StatCard
          label="Total paid"
          value={formatTaka(stats.totalPaid)}
          hint={`${stats.succeededPaymentsCount} successful payment${stats.succeededPaymentsCount === 1 ? '' : 's'}`}
          icon={WalletIcon}
          tone="success"
        />
        <StatCard
          label="Applications"
          value={stats.totalBookings}
          hint={stats.pendingCount ? `${stats.pendingCount} waiting for review` : 'None pending review'}
          icon={ClipboardListIcon}
          tone="primary"
        />
        <StatCard
          label="Payment deadline"
          value={approvedDue ? (mounted ? formatCountdown(approvedDue.paymentDueAt) : '…') : 'Clear'}
          hint={
            approvedDue?.paymentDueAt
              ? mounted
                ? `Pay before ${formatDateTime(approvedDue.paymentDueAt)}`
                : 'Payment window open'
              : 'Nothing due right now'
          }
          icon={TimerIcon}
          tone={approvedDue ? 'saffron' : 'primary'}
        />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-5">
          {active && activeHostel ? (
            <section className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10">
              <div className="relative h-36 bg-muted sm:h-44">
                {activeImg && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={activeImg} alt="" className="size-full object-cover" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />
                <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                  <div className="min-w-0 text-white">
                    <p className="text-[0.7rem] font-medium tracking-[0.14em] text-white/75 uppercase">
                      Current booking
                    </p>
                    <h2 className="mt-1 truncate font-display text-xl font-semibold sm:text-2xl">
                      {activeHostel.name}
                    </h2>
                    <p className="mt-0.5 truncate text-xs text-white/80">
                      Room {active.seat?.room?.roomNumber} · Seat {active.seat?.label} ·{' '}
                      {activeHostel.area}, {activeHostel.city}
                    </p>
                  </div>
                  <StatusBadge status={active.status} className="shrink-0 border-transparent bg-background/90" />
                </div>
              </div>

              <div className="flex flex-col gap-4 p-4 sm:p-5">
                {active.status === 'APPROVED' && active.paymentDueAt && (
                  <>
                    <Alert className="rounded-xl border-info/40 bg-info/10">
                      <TimerIcon />
                      <AlertTitle>
                        Approved — {mounted ? formatCountdown(active.paymentDueAt) : 'payment window open'} to pay
                      </AlertTitle>
                      <AlertDescription>
                        Complete Stripe Checkout before the 48-hour window closes to lock your seat.
                      </AlertDescription>
                    </Alert>
                    <div className="flex flex-wrap gap-2">
                      <Button className="rounded-xl" onClick={() => setPayBooking(active)}>
                        <CreditCardIcon data-icon="inline-start" />
                        Pay {formatTaka(active.totalAmount)}
                      </Button>
                      <ButtonLink variant="outline" className="rounded-xl" href="/dashboard/student/bookings">
                        Manage booking
                      </ButtonLink>
                    </div>
                  </>
                )}
                {active.status === 'PENDING' && (
                  <Alert className="rounded-xl border-warning/40 bg-warning/10">
                    <InfoIcon />
                    <AlertTitle>Waiting for manager review</AlertTitle>
                    <AlertDescription>Nothing is charged until approval.</AlertDescription>
                  </Alert>
                )}
                {active.status === 'PAID' && (
                  <Alert className="rounded-xl border-success/40 bg-success/10">
                    <PartyPopperIcon />
                    <AlertTitle>You&apos;re all set for move-in</AlertTitle>
                    <AlertDescription>
                      Your seat is reserved and your PDF invoice is available in Payments.
                    </AlertDescription>
                  </Alert>
                )}

                <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm sm:grid-cols-4">
                  <div>
                    <dt className="text-xs text-muted-foreground">Move-in date</dt>
                    <dd className="mt-0.5 font-medium">{formatDate(active.startDate)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Duration</dt>
                    <dd className="mt-0.5 font-medium">{active.months} mo</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Monthly rent</dt>
                    <dd className="mt-0.5 font-medium">{formatTaka(active.monthlyRent)}</dd>
                  </div>
                  <div>
                    <dt className="text-xs text-muted-foreground">Total</dt>
                    <dd className="mt-0.5 font-display text-base font-semibold">
                      {formatTaka(active.totalAmount)}
                    </dd>
                  </div>
                </dl>
              </div>
            </section>
          ) : (
            <section className="flex flex-col items-start gap-4 rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:p-8">
              <span className="grid size-11 place-items-center rounded-xl bg-primary/10 text-primary">
                <CalendarCheckIcon className="size-5" />
              </span>
              <div className="max-w-md">
                <h2 className="font-display text-xl font-semibold">No active booking yet</h2>
                <p className="mt-1.5 text-sm/relaxed text-muted-foreground">
                  Browse verified hostels, pick a free seat and apply. You pay only after approval.
                </p>
              </div>
              <ButtonLink className="rounded-xl" href="/hostels">
                <SearchIcon data-icon="inline-start" />
                Browse hostels
              </ButtonLink>
            </section>
          )}

          <section className="rounded-2xl bg-card ring-1 ring-foreground/10">
            <div className="flex items-center justify-between gap-3 p-4 sm:px-5">
              <h2 className="font-display text-lg font-semibold">Recent bookings</h2>
              <ButtonLink variant="ghost" size="sm" href="/dashboard/student/bookings">
                View all <ChevronRightIcon data-icon="inline-end" />
              </ButtonLink>
            </div>
            {bookings.length === 0 ? (
              <p className="px-5 pb-5 text-sm text-muted-foreground">
                Your applications and stays will appear here.
              </p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="pl-5">Hostel &amp; seat</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Move-in</TableHead>
                      <TableHead className="text-right">Total</TableHead>
                      <TableHead className="pr-5" />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bookings.slice(0, 4).map((b) => (
                      <TableRow key={b.id}>
                        <TableCell className="pl-5">
                          <p className="font-medium">{b.seat?.room?.hostel?.name ?? '—'}</p>
                          <p className="text-xs text-muted-foreground">
                            Room {b.seat?.room?.roomNumber} · Seat {b.seat?.label}
                          </p>
                        </TableCell>
                        <TableCell><StatusBadge status={b.status} /></TableCell>
                        <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                          {formatDate(b.startDate)}
                        </TableCell>
                        <TableCell className="text-right font-medium whitespace-nowrap">
                          {formatTaka(b.totalAmount)}
                        </TableCell>
                        <TableCell className="pr-5 text-right">
                          <Button variant="ghost" size="sm" onClick={() => setDetailBooking(b)}>
                            Details
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </section>
        </div>

        <div className="flex flex-col gap-5">
          <section className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold">Picked for you</h2>
              <ButtonLink variant="ghost" size="sm" href="/hostels">All hostels</ButtonLink>
            </div>
            <div className="mt-3 flex flex-col gap-1">
              {recommended.map((h) => {
                const img = safeImageUrl(h.imageUrl)
                return (
                  <Link
                    key={h.id}
                    href={`/hostels/${h.id}`}
                    className="group flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-muted"
                  >
                    <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                      {img && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={img} alt="" className="size-full object-cover" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium group-hover:text-primary">
                        {h.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {h.area}, {h.city} · {h.minRent ? formatTaka(h.minRent) : '—'}/mo
                      </span>
                    </span>
                    <ChevronRightIcon className="size-4 text-muted-foreground" />
                  </Link>
                )
              })}
            </div>
          </section>

          <section className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold">Profile readiness</h2>
              <ShieldCheckIcon className="size-4 text-primary" />
            </div>
            <ul className="mt-3 flex flex-col gap-2">
              {profileChecks.map((item) => (
                <li key={item.label} className="flex items-center justify-between gap-3 text-sm">
                  <span>{item.label}</span>
                  <span
                    className={
                      item.ok
                        ? 'rounded-full bg-success/12 px-2 py-0.5 text-xs font-medium'
                        : 'rounded-full bg-warning/18 px-2 py-0.5 text-xs font-medium'
                    }
                  >
                    {item.ok ? 'Done' : 'Missing'}
                  </span>
                </li>
              ))}
            </ul>
            <ButtonLink variant="outline" className="mt-4 w-full rounded-xl" href="/dashboard/student/profile">
              Update profile
            </ButtonLink>
          </section>
        </div>
      </div>

      <PayDialog booking={payBooking} open={!!payBooking} onOpenChange={(o) => !o && setPayBooking(null)} />
      <BookingDetailDialog booking={detailBooking} open={!!detailBooking} onOpenChange={(o) => !o && setDetailBooking(null)} />
    </>
  )
}
