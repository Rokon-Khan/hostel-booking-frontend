'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { toast } from 'sonner'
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
import { useMounted } from '@/hooks/use-mounted'
import { PageHeader } from '@/components/dashboard/page-header'
import { PayDialog } from '@/components/dashboard/pay-dialog'
import { StatCard } from '@/components/dashboard/stat-card'
import { useAppStore } from '@/components/providers/app-store'
import { StatusBadge } from '@/components/shared/status-badge'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
  formatCountdown,
  formatDate,
  formatDateTime,
  formatTaka,
} from '@/lib/format'
import {
  bookingDetails,
  hostelMinRent,
  hostelOccupancy,
  hostelRating,
  publishedHostels,
  sumPaidAmount,
} from '@/lib/selectors'
import { ButtonLink } from '@/components/shared/button-link'

export default function StudentOverviewPage() {
  const { state, currentUser } = useAppStore()
  const [payBookingId, setPayBookingId] = React.useState<string | null>(null)
  const [detailId, setDetailId] = React.useState<string | null>(null)
  const mounted = useMounted()

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get('welcome') === '1') {
      toast.success('Welcome to Thikana!', {
        description: 'Demo mode: you are signed in as the sample student, Tanvir Ahmed.',
      })
      window.history.replaceState({}, '', '/dashboard/student')
    }
  }, [])

  if (!currentUser) return null

  const myBookings = state.bookings
    .filter((booking) => booking.studentId === currentUser.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const active = myBookings.find((booking) =>
    ['PENDING', 'APPROVED', 'PAID'].includes(booking.status),
  )
  const activeDetails = active ? bookingDetails(state, active.id) : null

  const myBookingIds = new Set(myBookings.map((booking) => booking.id))
  const myPayments = state.payments.filter((payment) => myBookingIds.has(payment.bookingId))
  const totalPaid = sumPaidAmount(myPayments)
  const pendingCount = myBookings.filter((booking) => booking.status === 'PENDING').length
  const approvedDue = myBookings.find(
    (booking) => booking.status === 'APPROVED' && booking.paymentDueAt,
  )

  const profileChecks = [
    { label: 'Full name', ok: currentUser.name.trim().length > 2 },
    { label: 'Gender set (needed to apply)', ok: Boolean(currentUser.gender) },
    { label: 'Phone number', ok: Boolean(currentUser.phone) },
    { label: 'University', ok: Boolean(currentUser.university) },
  ]

  const recommended = publishedHostels(state)
    .filter((hostel) => hostel.id !== activeDetails?.hostel?.id)
    .filter((hostel) => !currentUser.gender || hostel.genderType === currentUser.gender)
    .filter((hostel) => hostelOccupancy(state, hostel.id).available > 0)
    .sort((a, b) => hostelRating(state, b.id).average - hostelRating(state, a.id).average)
    .slice(0, 3)

  const firstName = currentUser.name.split(' ')[0]

  return (
    <>
      <PageHeader
        eyebrow="Student dashboard"
        title={`Welcome back, ${firstName}.`}
        description="Track your application, pay for an approved seat and keep your stay organised."
        actions={
          <ButtonLink className="rounded-xl" href="/hostels">
            <SearchIcon data-icon="inline-start" />
            Find a seat</ButtonLink>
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
                  : active.status === 'PAID'
                    ? 'Active'
                    : '—'
                : 'None'
          }
          hint={
            activeDetails?.hostel
              ? `${activeDetails.hostel.name} · Seat ${activeDetails.seat?.label}`
              : 'No active booking yet'
          }
          icon={CalendarCheckIcon}
          tone={active ? 'info' : 'primary'}
        />
        <StatCard
          label="Total paid"
          value={formatTaka(totalPaid)}
          hint={`${myPayments.filter((payment) => payment.status === 'SUCCEEDED').length} successful payment${myPayments.filter((payment) => payment.status === 'SUCCEEDED').length === 1 ? '' : 's'}`}
          icon={WalletIcon}
          tone="success"
        />
        <StatCard
          label="Applications"
          value={myBookings.length}
          hint={pendingCount ? `${pendingCount} waiting for review` : 'None pending review'}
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
          {activeDetails?.hostel && activeDetails.room && activeDetails.seat && active ? (
            <section
              aria-labelledby="active-booking-title"
              className="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10"
            >
              <div className="relative h-36 sm:h-44">
                {activeDetails.hostel.imageUrl && (
                  <Image
                    src={activeDetails.hostel.imageUrl}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 640px, 100vw"
                    className="object-cover"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />
                <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                  <div className="min-w-0 text-white">
                    <p className="text-[0.7rem] font-medium tracking-[0.14em] text-white/75 uppercase">
                      Current booking
                    </p>
                    <h2
                      id="active-booking-title"
                      className="mt-1 truncate font-display text-xl font-semibold sm:text-2xl"
                    >
                      {activeDetails.hostel.name}
                    </h2>
                    <p className="mt-0.5 truncate text-xs text-white/80">
                      Room {activeDetails.room.roomNumber} · Seat {activeDetails.seat.label} ·{' '}
                      {activeDetails.hostel.area}, {activeDetails.hostel.city}
                    </p>
                  </div>
                  <StatusBadge
                    status={active.status}
                    className="shrink-0 border-transparent bg-background/90"
                  />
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
                        {mounted
                          ? `Pay before ${formatDateTime(active.paymentDueAt)} to lock this seat. If the window passes, the booking is cancelled automatically.`
                          : 'Complete payment before the 48-hour window closes to lock this seat.'}
                      </AlertDescription>
                    </Alert>
                    <div className="flex flex-wrap gap-2">
                      <Button className="rounded-xl" onClick={() => setPayBookingId(active.id)}>
                        <CreditCardIcon data-icon="inline-start" />
                        Pay {formatTaka(active.totalAmount)}
                      </Button>
                      <ButtonLink variant="outline" className="rounded-xl" href="/dashboard/student/bookings">
                        Manage booking</ButtonLink>
                    </div>
                  </>
                )}

                {active.status === 'PENDING' && (
                  <Alert className="rounded-xl border-warning/40 bg-warning/10">
                    <InfoIcon />
                    <AlertTitle>Waiting for the manager to review</AlertTitle>
                    <AlertDescription>
                      Applications are usually answered within a day. You will be asked to pay only
                      after approval — nothing is charged while pending.
                    </AlertDescription>
                  </Alert>
                )}

                {active.status === 'PAID' && (
                  <Alert className="rounded-xl border-success/40 bg-success/10">
                    <PartyPopperIcon />
                    <AlertTitle>You&apos;re all set for move-in</AlertTitle>
                    <AlertDescription suppressHydrationWarning>
                      Paid {active.paidAt ? formatDateTime(active.paidAt) : ''}. The manager marks
                      the stay completed when you check out.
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
                    <dd className="mt-0.5 font-medium">
                      {active.months} month{active.months === 1 ? '' : 's'}
                    </dd>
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
                <CalendarCheckIcon className="size-5" aria-hidden />
              </span>
              <div className="max-w-md">
                <h2 className="font-display text-xl font-semibold">No active booking yet</h2>
                <p className="mt-1.5 text-sm/relaxed text-muted-foreground">
                  Browse verified hostels, pick a free seat on the live seat map and send your first
                  application. You pay only after the manager approves.
                </p>
              </div>
              <ButtonLink className="rounded-xl" href="/hostels">
                <SearchIcon data-icon="inline-start" />
                Browse hostels</ButtonLink>
            </section>
          )}

          <section
            aria-labelledby="recent-bookings-title"
            className="rounded-2xl bg-card ring-1 ring-foreground/10"
          >
            <div className="flex items-center justify-between gap-3 p-4 sm:px-5">
              <h2 id="recent-bookings-title" className="font-display text-lg font-semibold">
                Recent bookings
              </h2>
              <ButtonLink variant="ghost" size="sm" href="/dashboard/student/bookings">
                View all
                <ChevronRightIcon data-icon="inline-end" /></ButtonLink>
            </div>
            {myBookings.length === 0 ? (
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
                      <TableHead className="pr-5">
                        <span className="sr-only">Actions</span>
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {myBookings.slice(0, 4).map((booking) => {
                      const info = bookingDetails(state, booking.id)
                      return (
                        <TableRow key={booking.id}>
                          <TableCell className="pl-5">
                            <p className="font-medium">{info?.hostel?.name ?? '—'}</p>
                            <p className="text-xs text-muted-foreground">
                              Room {info?.room?.roomNumber} · Seat {info?.seat?.label}
                            </p>
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={booking.status} />
                          </TableCell>
                          <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                            {formatDate(booking.startDate)}
                          </TableCell>
                          <TableCell className="text-right font-medium whitespace-nowrap">
                            {formatTaka(booking.totalAmount)}
                          </TableCell>
                          <TableCell className="pr-5 text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDetailId(booking.id)}
                            >
                              Details
                            </Button>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </section>
        </div>

        <div className="flex flex-col gap-5">
          <section
            aria-labelledby="recommended-title"
            className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 id="recommended-title" className="font-display text-lg font-semibold">
                Picked for you
              </h2>
              <ButtonLink variant="ghost" size="sm" href="/hostels">
                All hostels</ButtonLink>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Top-rated hostels with free seats{currentUser.gender ? ' for your profile' : ''}.
            </p>
            <div className="mt-3 flex flex-col gap-1">
              {recommended.length === 0 && (
                <p className="py-4 text-sm text-muted-foreground">
                  No matching hostels with free seats right now.
                </p>
              )}
              {recommended.map((hostel) => {
                const rating = hostelRating(state, hostel.id)
                const rent = hostelMinRent(state, hostel.id)
                return (
                  <Link
                    key={hostel.id}
                    href={`/hostels/${hostel.id}`}
                    className="group flex items-center gap-3 rounded-xl p-2 transition-colors hover:bg-muted"
                  >
                    <span className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                      {hostel.imageUrl && (
                        <Image src={hostel.imageUrl} alt="" fill sizes="56px" className="object-cover" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium transition-colors group-hover:text-primary">
                        {hostel.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {hostel.area}, {hostel.city} · ★ {rating.count ? rating.average.toFixed(1) : 'New'} ·{' '}
                        {rent ? formatTaka(rent) : '—'}/mo
                      </span>
                    </span>
                    <ChevronRightIcon
                      className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </Link>
                )
              })}
            </div>
          </section>

          <section className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold">Profile readiness</h2>
              <ShieldCheckIcon className="size-4 text-primary" aria-hidden />
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Managers see this when they review your application.
            </p>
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
              Update profile</ButtonLink>
          </section>
        </div>
      </div>

      <PayDialog
        bookingId={payBookingId}
        open={payBookingId !== null}
        onOpenChange={(open) => !open && setPayBookingId(null)}
      />
      <BookingDetailDialog
        bookingId={detailId}
        open={detailId !== null}
        onOpenChange={(open) => !open && setDetailId(null)}
      />
    </>
  )
}
