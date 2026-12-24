import {
  Building2Icon,
  ClipboardListIcon,
  ScrollTextIcon,
  UsersIcon,
  WalletIcon,
} from 'lucide-react'

import { DonutChart, RevenueChart } from '@/components/dashboard/charts'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatCard } from '@/components/dashboard/stat-card'
import { ButtonLink } from '@/components/shared/button-link'
import { bookingStatusShort, formatDate, formatTaka, timeAgo } from '@/lib/format'
import { getAdminStats } from '@/service/dashboardService'

export const dynamic = 'force-dynamic'

const actionLabels: Record<string, string> = {
  USER_BLOCKED: 'blocked',
  USER_UNBLOCKED: 'unblocked',
  ROLE_CHANGED: 'changed the role of',
  REFUND_ISSUED: 'issued a refund on',
  BOOKING_CANCELLED: 'cancelled booking',
  HOSTEL_PUBLISHED: 'published hostel',
  HOSTEL_UNPUBLISHED: 'unpublished hostel',
  HOSTEL_DELETED: 'deleted hostel',
}

export default async function AdminOverviewPage() {
  const res = await getAdminStats()
  const stats = res.data ?? {
    users: { total: 0, students: 0, managers: 0, admins: 0, blocked: 0 },
    hostels: { total: 0, published: 0, draftOrRemoved: 0 },
    occupancy: { totalSeats: 0, occupiedSeats: 0, heldSeats: 0, rate: 0 },
    bookings: {
      total: 0,
      active: 0,
      byStatus: { PENDING: 0, APPROVED: 0, PAID: 0, COMPLETED: 0, REJECTED: 0, CANCELLED: 0 },
    },
    revenue: { collected: 0, refunded: 0, monthly: [] },
    recentLogs: [],
  }

  const chartData = stats.revenue.monthly.map((m) => ({
    month: m.label,
    revenue: Math.round(m.revenue / 100),
  }))

  const counts = stats.bookings.byStatus
  const statusSlices = [
    { name: bookingStatusShort.PENDING, value: counts.PENDING, color: 'var(--chart-2)' },
    { name: bookingStatusShort.APPROVED, value: counts.APPROVED, color: 'var(--chart-3)' },
    { name: bookingStatusShort.PAID, value: counts.PAID, color: 'var(--chart-1)' },
    { name: bookingStatusShort.COMPLETED, value: counts.COMPLETED, color: 'var(--chart-5)' },
    { name: bookingStatusShort.REJECTED, value: counts.REJECTED, color: 'var(--chart-4)' },
    { name: bookingStatusShort.CANCELLED, value: counts.CANCELLED, color: 'var(--muted-foreground)' },
  ]

  const roleSlices = [
    { name: 'Students', value: stats.users.students, color: 'var(--chart-1)' },
    { name: 'Managers', value: stats.users.managers, color: 'var(--chart-3)' },
    { name: 'Admins', value: stats.users.admins, color: 'var(--chart-2)' },
  ]

  return (
    <>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Platform overview"
        description="Users, hostels, bookings, revenue and sensitive audit activity across Thikana."
        actions={
          <ButtonLink variant="outline" className="rounded-xl" href="/dashboard/admin/audit-logs">
            <ScrollTextIcon data-icon="inline-start" /> Audit log
          </ButtonLink>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total users"
          value={stats.users.total}
          hint={`${stats.users.students} students · ${stats.users.managers} managers · ${stats.users.blocked} blocked`}
          icon={UsersIcon}
          tone="primary"
        />
        <StatCard
          label="Active bookings"
          value={stats.bookings.active}
          hint={`${counts.PENDING} pending · ${counts.PAID} staying`}
          icon={ClipboardListIcon}
          tone="info"
        />
        <StatCard
          label="Revenue collected"
          value={formatTaka(stats.revenue.collected)}
          hint={`${formatTaka(stats.revenue.refunded)} refunded`}
          icon={WalletIcon}
          tone="success"
        />
        <StatCard
          label="Hostels"
          value={stats.hostels.published}
          hint={`${stats.occupancy.rate}% seat occupancy · ${stats.hostels.draftOrRemoved} draft/removed`}
          icon={Building2Icon}
          tone="primary"
        />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-5">
          <section className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h2 className="font-display text-lg font-semibold">Revenue · last 6 months</h2>
                <p className="mt-0.5 text-xs text-muted-foreground">Successful Stripe payments.</p>
              </div>
              <p className="font-display text-2xl font-semibold">{formatTaka(stats.revenue.collected)}</p>
            </div>
            <div className="mt-3"><RevenueChart data={chartData} /></div>
          </section>

          <section className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold">Bookings by status</h2>
              <ButtonLink variant="ghost" size="sm" href="/dashboard/admin/bookings">All bookings</ButtonLink>
            </div>
            <div className="mt-4">
              <DonutChart data={statusSlices} centerLabel="bookings" centerValue={String(stats.bookings.total)} />
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-5">
          <section className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
            <h2 className="font-display text-lg font-semibold">Accounts by role</h2>
            <div className="mt-4">
              <DonutChart data={roleSlices} centerLabel="users" centerValue={String(stats.users.total)} />
            </div>
            <ButtonLink variant="outline" className="mt-4 w-full rounded-xl" href="/dashboard/admin/users">
              Manage users
            </ButtonLink>
          </section>

          <section className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold">Recent admin activity</h2>
              <ButtonLink variant="ghost" size="sm" href="/dashboard/admin/audit-logs">View all</ButtonLink>
            </div>
            <ul className="mt-3 flex flex-col gap-3">
              {stats.recentLogs.map((log) => {
                const name = typeof log.metadata?.name === 'string' ? log.metadata.name : undefined
                return (
                  <li key={log.id} className="flex items-start gap-3">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                    <div className="min-w-0">
                      <p className="text-sm/relaxed">
                        {log.actor?.fullName ?? 'Admin'} {actionLabels[log.action] ?? log.action.toLowerCase()}{' '}
                        {name ?? log.targetType.toLowerCase()}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(log.createdAt)} · {timeAgo(log.createdAt)} · {log.action}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        </div>
      </div>
    </>
  )
}
