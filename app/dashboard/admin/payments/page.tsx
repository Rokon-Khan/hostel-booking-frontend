'use client'

import * as React from 'react'
import { CreditCardIcon, RotateCcwIcon, WalletIcon } from 'lucide-react'

import { PageHeader } from '@/components/dashboard/page-header'
import { StatCard } from '@/components/dashboard/stat-card'
import { useAppStore } from '@/components/providers/app-store'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { formatDateTime, formatTaka } from '@/lib/format'
import { bookingDetails, sumPaidAmount } from '@/lib/selectors'

export default function AdminPaymentsPage() {
  const { state, actions } = useAppStore()
  const [refundPaymentId, setRefundPaymentId] = React.useState<string | null>(null)
  const [reason, setReason] = React.useState('')

  const payments = [...state.payments].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )
  const collected = sumPaidAmount(payments)
  const refundedPayments = payments.filter((payment) => payment.status === 'REFUNDED')
  const refunded = refundedPayments.reduce((sum, payment) => sum + payment.amount, 0)
  const succeededCount = payments.filter((payment) => payment.status === 'SUCCEEDED').length
  const refundTarget = refundPaymentId
    ? payments.find((payment) => payment.id === refundPaymentId)
    : undefined
  const refundInfo = refundTarget ? bookingDetails(state, refundTarget.bookingId) : null

  React.useEffect(() => {
    if (refundPaymentId) setReason('')
  }, [refundPaymentId])

  const submitRefund = (event: React.FormEvent) => {
    event.preventDefault()
    if (!refundPaymentId) return
    const result = actions.refundPayment(refundPaymentId, reason)
    if (result.ok) setRefundPaymentId(null)
  }

  return (
    <>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Payments"
        description="Every Stripe Checkout attempt on the platform. Refunding a payment also cancels its booking and writes to the audit log."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Collected"
          value={formatTaka(collected)}
          hint={`${succeededCount} successful payment${succeededCount === 1 ? '' : 's'}`}
          icon={WalletIcon}
          tone="success"
        />
        <StatCard
          label="Refunded"
          value={formatTaka(refunded)}
          hint={`${refundedPayments.length} refund${refundedPayments.length === 1 ? '' : 's'} issued`}
          icon={RotateCcwIcon}
          tone="info"
        />
        <StatCard
          label="Payment records"
          value={payments.length}
          hint="Pending, succeeded, expired, failed and refunded"
          icon={CreditCardIcon}
          tone="primary"
        />
      </div>

      <div className="mt-5 rounded-2xl bg-card ring-1 ring-foreground/10">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Student</TableHead>
                <TableHead>Hostel &amp; seat</TableHead>
                <TableHead className="text-right">Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Stripe reference</TableHead>
                <TableHead className="pr-5 text-right">Action</TableHead>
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
                        Room {info?.room?.roomNumber ?? '—'} · Seat {info?.seat?.label ?? '—'}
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
                    <TableCell>
                      <span className="font-mono text-[0.7rem] text-muted-foreground">
                        {payment.stripeSessionId}
                      </span>
                    </TableCell>
                    <TableCell className="pr-5 text-right">
                      {payment.status === 'SUCCEEDED' ? (
                        <Button
                          size="sm"
                          variant="outline"
                          className="rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => setRefundPaymentId(payment.id)}
                        >
                          <RotateCcwIcon data-icon="inline-start" />
                          Refund
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </div>
      </div>

      <Dialog open={refundPaymentId !== null} onOpenChange={(open) => !open && setRefundPaymentId(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Refund this payment?</DialogTitle>
            <DialogDescription>
              {refundInfo?.student
                ? `${formatTaka(refundTarget?.amount ?? 0)} back to ${refundInfo.student.name} for ${refundInfo.hostel?.name} (Room ${refundInfo.room?.roomNumber} · Seat ${refundInfo.seat?.label}).`
                : 'The payment is refunded via Stripe and the booking is cancelled.'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={submitRefund} className="flex flex-col gap-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="refund-reason">Reason (stored on the booking)</FieldLabel>
                <Textarea
                  id="refund-reason"
                  rows={3}
                  maxLength={240}
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  placeholder="e.g. Duplicate payment — student paid twice."
                  className="rounded-xl"
                />
                <FieldDescription>
                  Refunding cancels the booking, expires any open session and records both actions
                  in the audit log.
                </FieldDescription>
              </Field>
            </FieldGroup>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setRefundPaymentId(null)}>
                Keep payment
              </Button>
              <Button type="submit" variant="destructive">
                Issue refund
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
