'use client'

import { CreditCardIcon, ReceiptTextIcon, RotateCcwIcon, WalletIcon } from 'lucide-react'

import { PageHeader } from '@/components/dashboard/page-header'
import { StatCard } from '@/components/dashboard/stat-card'
import { useAppStore } from '@/components/providers/app-store'
import { StatusBadge } from '@/components/shared/status-badge'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDateTime, formatTaka } from '@/lib/format'
import { bookingDetails, managerBookingIds, sumPaidAmount } from '@/lib/selectors'

export default function ManagerPaymentsPage() {
  const { state, currentUser } = useAppStore()
  if (!currentUser) return null

  const bookingIds = managerBookingIds(state, currentUser.id)
  const payments = state.payments
    .filter((payment) => bookingIds.has(payment.bookingId))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const collected = sumPaidAmount(payments)
  const succeededCount = payments.filter((payment) => payment.status === 'SUCCEEDED').length
  const now = new Date()
  const thisMonth = payments
    .filter(
      (payment) =>
        payment.status === 'SUCCEEDED' &&
        payment.paidAt &&
        new Date(payment.paidAt).getMonth() === now.getMonth() &&
        new Date(payment.paidAt).getFullYear() === now.getFullYear(),
    )
    .reduce((sum, payment) => sum + payment.amount, 0)
  const refunded = payments
    .filter((payment) => payment.status === 'REFUNDED')
    .reduce((sum, payment) => sum + payment.amount, 0)
  const pendingCheckouts = payments.filter((payment) => payment.status === 'PENDING').length

  return (
    <>
      <PageHeader
        eyebrow="Manager dashboard"
        title="Payments"
        description="Only payments confirmed by the Stripe webhook are marked successful. A browser reaching the success page never changes anything here."
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard
          label="Collected (all time)"
          value={formatTaka(collected)}
          hint={`${succeededCount} successful payment${succeededCount === 1 ? '' : 's'}`}
          icon={WalletIcon}
          tone="success"
        />
        <StatCard
          label="This month"
          value={formatTaka(thisMonth)}
          hint="Confirmed since the 1st"
          icon={ReceiptTextIcon}
          tone="primary"
        />
        <StatCard
          label="Open checkouts"
          value={pendingCheckouts}
          hint="Sessions waiting for the webhook"
          icon={CreditCardIcon}
          tone={pendingCheckouts ? 'saffron' : 'primary'}
        />
        <StatCard
          label="Refunded"
          value={formatTaka(refunded)}
          hint="Issued by an admin"
          icon={RotateCcwIcon}
          tone="info"
        />
      </div>

      <div className="mt-5 rounded-2xl bg-card ring-1 ring-foreground/10">
        {payments.length === 0 ? (
          <Empty className="py-14">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ReceiptTextIcon />
              </EmptyMedia>
              <EmptyTitle className="font-display text-lg">No payments yet</EmptyTitle>
              <EmptyDescription>
                Payments for bookings in your hostels will be listed here as soon as students pay.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Student</TableHead>
                  <TableHead>Hostel &amp; seat</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="pr-5">Stripe reference</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((payment) => {
                  const info = bookingDetails(state, payment.bookingId)
                  const date = payment.refundedAt ?? payment.paidAt ?? payment.createdAt
                  return (
                    <TableRow key={payment.id}>
                      <TableCell className="pl-5">
                        <p className="font-medium">{info?.student?.name ?? 'Student'}</p>
                        <p className="text-xs text-muted-foreground">{info?.student?.email}</p>
                      </TableCell>
                      <TableCell>
                        <p className="font-medium">{info?.hostel?.name ?? '—'}</p>
                        <p className="text-xs text-muted-foreground">
                          Room {info?.room?.roomNumber} · Seat {info?.seat?.label}
                        </p>
                      </TableCell>
                      <TableCell className="text-right font-medium whitespace-nowrap">
                        {formatTaka(payment.amount)}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={payment.status} kind="payment" />
                      </TableCell>
                      <TableCell suppressHydrationWarning className="text-sm whitespace-nowrap text-muted-foreground">
                        {formatDateTime(date)}
                      </TableCell>
                      <TableCell className="pr-5">
                        <span className="font-mono text-[0.7rem] text-muted-foreground">
                          {payment.stripeSessionId}
                        </span>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </>
  )
}
