'use client'

import * as React from 'react'
import { useSearchParams } from 'next/navigation'
import {
  CheckCircle2Icon,
  ClockIcon,
  DownloadIcon,
  XCircleIcon,
} from 'lucide-react'

import { ButtonLink } from '@/components/shared/button-link'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Spinner } from '@/components/ui/spinner'
import { formatDateTime, formatTaka } from '@/lib/format'
import type { Payment } from '@/lib/types'
import { getPaymentSessionStatus } from '@/service/paymentService'

export function PaymentSuccessView() {
  const searchParams = useSearchParams()
  const sessionId = searchParams.get('session_id')
  const [payment, setPayment] = React.useState<Payment | null>(null)
  const [error, setError] = React.useState<string | null>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    if (!sessionId) {
      setError('No payment session ID found in the URL.')
      setLoading(false)
      return
    }

    let active = true
    let attempts = 0
    const poll = async () => {
      attempts += 1
      const res = await getPaymentSessionStatus(sessionId)
      if (!active) return
      if (res.success && res.data) {
        setPayment(res.data)
        setError(null)
        setLoading(false)
        // Poll briefly while webhook settles PENDING -> SUCCEEDED
        if (res.data.status === 'PENDING' && attempts < 6) {
          setTimeout(() => void poll(), 2500)
        }
      } else {
        setError(res.message || 'Could not load payment status.')
        setLoading(false)
      }
    }

    void poll()
    return () => {
      active = false
    }
  }, [sessionId])

  if (loading) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-4 rounded-2xl bg-card p-10 text-center ring-1 ring-foreground/10">
        <Spinner className="size-8" />
        <h1 className="font-display text-xl font-semibold">Checking payment status…</h1>
        <p className="text-sm text-muted-foreground">
          Confirming with the Stripe webhook record. This never modifies your booking from the browser.
        </p>
      </div>
    )
  }

  if (error || !payment) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center gap-4 rounded-2xl bg-card p-10 text-center ring-1 ring-foreground/10">
        <XCircleIcon className="size-12 text-destructive" />
        <h1 className="font-display text-2xl font-semibold">Could not verify session</h1>
        <p className="text-sm text-muted-foreground">{error || 'Session not found.'}</p>
        <ButtonLink href="/dashboard/student/payments">Go to my payments</ButtonLink>
      </div>
    )
  }

  const succeeded = payment.status === 'SUCCEEDED' || payment.status === 'PAID'
  const hostel = payment.booking?.seat?.room?.hostel
  const room = payment.booking?.seat?.room
  const seat = payment.booking?.seat

  return (
    <div className="mx-auto flex max-w-lg flex-col gap-5 rounded-2xl bg-card p-8 ring-1 ring-foreground/10 sm:p-10">
      <div className="flex flex-col items-center text-center">
        <div
          className={
            succeeded
              ? 'grid size-16 place-items-center rounded-2xl bg-success/12 text-success'
              : 'grid size-16 place-items-center rounded-2xl bg-warning/15 text-foreground'
          }
        >
          {succeeded ? (
            <CheckCircle2Icon className="size-9" />
          ) : (
            <ClockIcon className="size-9" />
          )}
        </div>
        <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          {succeeded ? 'Payment confirmed!' : 'Waiting for webhook confirmation'}
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          {succeeded
            ? 'Your seat is now locked and your invoice PDF is being emailed to you.'
            : 'Stripe is still confirming your payment. Check your payments page in a moment.'}
        </p>
      </div>

      <div className="rounded-xl bg-muted/50 p-4">
        <dl className="flex flex-col gap-2 text-sm">
          {hostel && (
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Hostel</dt>
              <dd className="text-right font-medium">{hostel.name}</dd>
            </div>
          )}
          {room && seat && (
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Seat</dt>
              <dd className="text-right font-medium">
                Room {room.roomNumber} · Seat {seat.label}
              </dd>
            </div>
          )}
          <div className="flex justify-between gap-4">
            <dt className="text-muted-foreground">Status</dt>
            <dd className="font-semibold">{payment.status}</dd>
          </div>
          {payment.paidAt && (
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Paid at</dt>
              <dd className="text-right">{formatDateTime(payment.paidAt)}</dd>
            </div>
          )}
          <Separator className="my-1" />
          <div className="flex items-baseline justify-between gap-4">
            <dt className="font-medium">Amount</dt>
            <dd className="font-display text-2xl font-semibold">{formatTaka(payment.amount)}</dd>
          </div>
        </dl>
      </div>

      <div className="flex flex-col gap-2 sm:flex-row">
        {payment.invoice && (
          <Button
            className="flex-1 rounded-xl"
            render={<a href={`/api/invoices/${payment.invoice.id}/pdf`} />}
          >
            <DownloadIcon data-icon="inline-start" />
            Download invoice PDF
          </Button>
        )}
        <ButtonLink
          variant={payment.invoice ? 'outline' : 'default'}
          className="flex-1 rounded-xl"
          href="/dashboard/student/bookings"
        >
          View my bookings
        </ButtonLink>
      </div>
    </div>
  )
}
