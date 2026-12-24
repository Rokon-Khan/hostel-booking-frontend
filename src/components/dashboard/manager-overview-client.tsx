'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Building2Icon,
  CheckIcon,
  ClipboardListIcon,
  DoorOpenIcon,
  ExternalLinkIcon,
  WalletIcon,
  XIcon,
} from 'lucide-react'
import { toast } from 'sonner'

import { RevenueChart } from '@/components/dashboard/charts'
import { PageHeader } from '@/components/dashboard/page-header'
import { RejectDialog } from '@/components/dashboard/reject-dialog'
import { StatCard } from '@/components/dashboard/stat-card'
import { ButtonLink } from '@/components/shared/button-link'
import { UserAvatar } from '@/components/shared/user-avatar'
import { Button } from '@/components/ui/button'
import { formatDate, formatTaka, safeImageUrl, timeAgo } from '@/lib/format'
import type { Booking, ManagerStats, User } from '@/lib/types'
import { approveBooking } from '@/service/bookingService'

export function ManagerOverviewClient({
  user,
  stats,
  pending,
}: {
  user: User
  stats: ManagerStats
  pending: Booking[]
}) {
  const router = useRouter()
  const [rejectId, setRejectId] = React.useState<string | null>(null)

  const chartData = stats.revenue.monthly.map((m) => ({
    month: m.label,
    revenue: Math.round(m.revenue / 100),
  }))

  const handleApprove = async (id: string) => {
    const res = await approveBooking(id)
    if (res.success) {
      toast.success('Application approved! Student has 48 hours to pay.')
      router.refresh()
    } else {
      toast.error(res.message || 'Could not approve application.')
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Manager dashboard"
        title={`Good to see you, ${user.fullName.split(' ')[0]}.`}
        description="Answer applications fast, keep seats filled and track confirmed revenue."
        actions={
          <>
            <ButtonLink variant="outline" className="rounded-xl" href="/dashboard/manager/bookings">
              <ClipboardListIcon data-icon="inline-start" /> All applications
            </ButtonLink>
            <ButtonLink className="rounded-xl" href="/dashboard/manager/hostels">
              <Building2Icon data-icon="inline-start" /> Manage hostels
            </ButtonLink>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Pending applications"
          value={stats.pendingRequests}
          hint={stats.pendingRequests ? 'Waiting for review' : 'Inbox is clear'}
          icon={ClipboardListIcon}
          tone={stats.pendingRequests ? 'saffron' : 'primary'}
        />
        <StatCard
          label="Seats filled"
          value={`${stats.seats.filled}/${stats.seats.total}`}
          hint={`${stats.seats.occupancyRate}% occupancy`}
          icon={DoorOpenIcon}
          tone="info"
        />
        <StatCard
          label="Revenue collected"
          value={formatTaka(stats.revenue.collected)}
          hint={`${stats.paidStays} paid stays`}
          icon={WalletIcon}
          tone="success"
        />
        <StatCard
          label="Hostels"
          value={stats.hostels.total}
          hint={`${stats.hostels.published} published · ${stats.hostels.draft} draft`}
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
            <ButtonLink variant="ghost" size="sm" href="/dashboard/manager/bookings">View all</ButtonLink>
          </div>

          {pending.length === 0 ? (
            <p className="px-5 pb-6 text-sm text-muted-foreground">No pending applications right now.</p>
          ) : (
            <ul className="divide-y divide-border/70 border-t border-border/70">
              {pending.slice(0, 4).map((b) => (
                <li key={b.id} className="flex flex-col gap-3 p-4 sm:px-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <UserAvatar name={b.student?.fullName ?? 'Student'} src={b.student?.profilePhoto} />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{b.student?.fullName ?? 'Student'}</p>
                        <p className="truncate text-xs text-muted-foreground">
                          {b.student?.university ?? b.student?.email} · {timeAgo(b.createdAt)}
                        </p>
                      </div>
                    </div>
                    <p className="font-display text-lg leading-none font-semibold">{formatTaka(b.totalAmount)}</p>
                  </div>
                  <div className="rounded-xl bg-muted/50 px-3 py-2 text-xs sm:text-sm">
                    <span className="font-medium">{b.seat?.room?.hostel?.name}</span> · Room{' '}
                    {b.seat?.room?.roomNumber} · Seat {b.seat?.label} · move-in {formatDate(b.startDate)} ·{' '}
                    {b.months} mo
                  </div>
                  {b.note && <p className="text-sm/relaxed text-muted-foreground">&ldquo;{b.note}&rdquo;</p>}
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" className="rounded-lg" onClick={() => handleApprove(b.id)}>
                      <CheckIcon data-icon="inline-start" /> Approve
                    </Button>
                    <Button size="sm" variant="outline" className="rounded-lg text-destructive" onClick={() => setRejectId(b.id)}>
                      <XIcon data-icon="inline-start" /> Reject
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="flex flex-col gap-5">
          <section className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
            <h2 className="font-display text-lg font-semibold">Revenue · last 6 months</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">Confirmed by Stripe webhook.</p>
            <div className="mt-3"><RevenueChart data={chartData} /></div>
          </section>

          <section className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold">Occupancy by hostel</h2>
              <ButtonLink variant="ghost" size="sm" href="/dashboard/manager/hostels">Manage</ButtonLink>
            </div>
            <ul className="mt-3 flex flex-col gap-4">
              {stats.hostelOccupancy.map((h) => {
                const img = safeImageUrl(h.imageUrl)
                return (
                  <li key={h.id} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between gap-3">
                      <Link href={`/dashboard/manager/hostels/${h.id}`} className="flex min-w-0 items-center gap-2 text-sm font-medium hover:text-primary">
                        <span className="relative size-7 shrink-0 overflow-hidden rounded-md bg-muted">
                          {img && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={img} alt="" className="size-full object-cover" />
                          )}
                        </span>
                        <span className="truncate">{h.name}</span>
                        {!h.isPublished && (
                          <span className="rounded-full bg-muted px-2 py-0.5 text-[0.65rem] text-muted-foreground">Draft</span>
                        )}
                      </Link>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {h.filledSeats}/{h.totalSeats} seats
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${h.occupancyRate}%` }} />
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>

          <ButtonLink variant="outline" className="w-full justify-between rounded-2xl bg-card px-4 py-6" href="/hostels">
            <span className="text-left">
              <span className="block text-sm font-medium">See public listings</span>
              <span className="block text-xs font-normal text-muted-foreground">Live browse page</span>
            </span>
            <ExternalLinkIcon className="size-4 text-muted-foreground" />
          </ButtonLink>
        </div>
      </div>

      <RejectDialog bookingId={rejectId} open={!!rejectId} onOpenChange={(o) => !o && setRejectId(null)} onSuccess={() => router.refresh()} />
    </>
  )
}
