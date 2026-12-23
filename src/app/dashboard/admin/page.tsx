'use client'

import Link from 'next/link'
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
import { useAppStore } from '@/components/providers/app-store'
import { Button } from '@/components/ui/button'
import { bookingStatusShort, formatDate, formatTaka, timeAgo } from '@/lib/format'
import { bookingStatusCounts, findUser, revenueByMonth, sumPaidAmount } from '@/lib/selectors'
import type { AuditLog } from '@/lib/types'
import { ButtonLink } from '@/components/shared/button-link'

const actionLabels: Record<string, string> = {
  USER_BLOCKED: 'blocked',
  USER_UNBLOCKED: 'unblocked',
  ROLE_CHANGED: 'changed the role of',
  REFUND_ISSUED: 'issued a refund on',
  BOOKING_CANCELLED: 'cancelled booking',
  HOSTEL_PUBLISHED: 'published hostel',
}

function describeLog(log: AuditLog, actorName: string, targetName?: string) {
  const verb = actionLabels[log.action] ?? log.action.toLowerCase()
  const metadataName =
    log.metadata && typeof log.metadata.name === 'string' ? log.metadata.name : undefined
  return `${actorName} ${verb} ${targetName ?? metadataName ?? log.targetType.toLowerCase()}`
}

export default function AdminOverviewPage() {
  const { state } = useAppStore()

  const users = state.users
  const students = users.filter((user) => user.role === 'STUDENT')
  const managers = users.filter((user) => user.role === 'MANAGER')
  const admins = users.filter((user) => user.role === 'ADMIN')
  const blocked = users.filter((user) => user.status === 'BLOCKED')

  const counts = bookingStatusCounts(state.bookings)
  const activeBookings = counts.PENDING + counts.APPROVED + counts.PAID
  const revenue = sumPaidAmount(state.payments)
  const refunded = state.payments
    .filter((payment) => payment.status === 'REFUNDED')
    .reduce((sum, payment) => sum + payment.amount, 0)
  const publishedHostels = state.hostels.filter((hostel) => hostel.isPublished && !hostel.deletedAt)

  const chartData = revenueByMonth(state.payments, undefined, 6)

  const statusSlices = [
    { name: bookingStatusShort.PENDING, value: counts.PENDING, color: 'var(--chart-2)' },
    { name: bookingStatusShort.APPROVED, value: counts.APPROVED, color: 'var(--chart-3)' },
    { name: bookingStatusShort.PAID, value: counts.PAID, color: 'var(--chart-1)' },
    { name: bookingStatusShort.COMPLETED, value: counts.COMPLETED, color: 'var(--chart-5)' },
    { name: bookingStatusShort.REJECTED, value: counts.REJECTED, color: 'var(--chart-4)' },
    { name: bookingStatusShort.CANCELLED, value: counts.CANCELLED, color: 'var(--muted-foreground)' },
  ]

  const roleSlices = [
    { name: 'Students', value: students.length, color: 'var(--chart-1)' },
    { name: 'Managers', value: managers.length, color: 'var(--chart-3)' },
    { name: 'Admins', value: admins.length, color: 'var(--chart-2)' },
  ]

  // Completed bookings still "hold" no seats, so active = booked seats.
  const recentLogs = [...state.auditLogs]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 6)

  return (
    <>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Platform overview"
        description="Users, hostels, bookings and money across Thikana. Sensitive actions are recorded in the audit log."
        actions={
          <ButtonLink variant="outline" className="rounded-xl" href="/dashboard/admin/audit-logs">
            <ScrollTextIcon data-icon="inline-start" />
            Audit log</ButtonLink>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Total users"
          value={users.length}
          hint={`${students.length} students · ${managers.length} managers · ${blocked.length} blocked`}
          icon={UsersIcon}
          tone="primary"
        />
        <StatCard
          label="Active bookings"
          value={activeBookings}
          hint={`${counts.PENDING} pending review · ${counts.PAID} staying`}
          icon={ClipboardListIcon}
          tone="info"
        />
        <StatCard
          label="Revenue collected"
          value={formatTaka(revenue)}
          hint={`${formatTaka(refunded)} refunded to students`}
          icon={WalletIcon}
          tone="success"
        />
        <StatCard
          label="Hostels"
          value={publishedHostels.length}
          hint={`${state.hostels.length - publishedHostels.length} draft or removed`}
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
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Successful payments across every hostel. Refunds are not netted out.
                </p>
              </div>
              <p className="font-display text-2xl font-semibold">{formatTaka(revenue)}</p>
            </div>
            <div className="mt-3">
              <RevenueChart data={chartData} />
            </div>
          </section>

          <section className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold">Bookings by status</h2>
              <ButtonLink variant="ghost" size="sm" href="/dashboard/admin/bookings">
                All bookings</ButtonLink>
            </div>
            <div className="mt-4">
              <DonutChart data={statusSlices} centerLabel="bookings" centerValue={String(state.bookings.length)} />
            </div>
          </section>
        </div>

        <div className="flex flex-col gap-5">
          <section className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
            <h2 className="font-display text-lg font-semibold">Accounts by role</h2>
            <div className="mt-4">
              <DonutChart data={roleSlices} centerLabel="users" centerValue={String(users.length)} />
            </div>
            <ButtonLink variant="outline" className="mt-4 w-full rounded-xl" href="/dashboard/admin/users">
              Manage users</ButtonLink>
          </section>

          <section className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="font-display text-lg font-semibold">Recent admin activity</h2>
              <ButtonLink variant="ghost" size="sm" href="/dashboard/admin/audit-logs">
                View all</ButtonLink>
            </div>
            <ul className="mt-3 flex flex-col gap-3">
              {recentLogs.map((log) => {
                const actor = findUser(state, log.actorId)
                const targetName =
                  log.targetType === 'User' ? findUser(state, log.targetId)?.name : undefined
                return (
                  <li key={log.id} className="flex items-start gap-3">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
                    <div className="min-w-0">
                      <p className="text-sm/relaxed">
                        {describeLog(log, actor?.name ?? 'Admin', targetName)}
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
