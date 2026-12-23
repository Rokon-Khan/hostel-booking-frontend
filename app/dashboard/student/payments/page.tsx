'use client'

import Link from 'next/link'
import { CreditCardIcon, ReceiptTextIcon, RotateCcwIcon, WalletIcon } from 'lucide-react'

import { PageHeader } from '@/components/dashboard/page-header'
import { StatCard } from '@/components/dashboard/stat-card'
import { useAppStore } from '@/components/providers/app-store'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDateTime, formatTaka } from '@/lib/format'
import { bookingDetails } from '@/lib/selectors'
import { ButtonLink } from '@/components/shared/button-link'

export default function StudentPaymentsPage() {
  const { state, currentUser } = useAppStore()
  if (!currentUser) return null

  const myBookingIds = new Set(
    state.bookings.filter((booking) => booking.studentId === currentUser.id).map((booking) => booking.id),
  )
  const myPayments = state.payments
    .filter((payment) => myBookingIds.has(payment.bookingId))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const succeeded = myPayments.filter((payment) => payment.status === 'SUCCEEDED')
  const refunded = myPayments.filter((payment) => payment.status === 'REFUNDED')
  const totalPaid = succeeded.reduce((sum, payment) => sum + payment.amount, 0)
  const totalRefunded = refunded.reduce((sum, payment) => sum + payment.amount, 0)

  return (
    <>
      <PageHeader
        eyebrow="Student dashboard"
        title="Payments"
        description="Every checkout attempt on your bookings — successful, expired or refunded. Paid amounts come from the payment record, never from the browser."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Total paid"
          value={formatTaka(totalPaid)}
          hint={`${succeeded.length} successful payment${succeeded.length === 1 ? '' : 's'}`}
          icon={WalletIcon}
          tone="success"
        />
        <StatCard
          label="Checkout attempts"
          value={myPayments.length}
          hint="Includes expired and refunded sessions"
          icon={CreditCardIcon}
          tone="primary"
        />
        <StatCard
          label="Refunded"
          value={formatTaka(totalRefunded)}
          hint={refunded.length ? `${refunded.length} refund${refunded.length === 1 ? '' : 's'} issued by admin` : 'No refunds on your account'}
          icon={RotateCcwIcon}
          tone="info"
        />
      </div>

      <div className="mt-5 rounded-2xl bg-card ring-1 ring-foreground/10">
        {myPayments.length === 0 ? (
          <Empty className="py-16">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ReceiptTextIcon />
              </EmptyMedia>
              <EmptyTitle className="font-display text-lg">No payments yet</EmptyTitle>
              <EmptyDescription>
                Once a manager approves your application you can pay securely and your receipt will
                appear here.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <ButtonLink variant="outline" href="/dashboard/student/bookings">
                Go to my bookings</ButtonLink>
            </EmptyContent>
          </Empty>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Hostel &amp; seat</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="pr-5">Stripe reference</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {myPayments.map((payment) => {
                  const info = bookingDetails(state, payment.bookingId)
                  const date = payment.refundedAt ?? payment.paidAt ?? payment.createdAt
                  return (
                    <TableRow key={payment.id}>
                      <TableCell className="pl-5">
                        <p className="font-medium">{info?.hostel?.name ?? 'Booking removed'}</p>
                        <p className="text-xs text-muted-foreground">
                          Room {info?.room?.roomNumber ?? '—'} · Seat {info?.seat?.label ?? '—'}
                        </p>
                      </TableCell>
                      <TableCell className="font-medium whitespace-nowrap">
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
