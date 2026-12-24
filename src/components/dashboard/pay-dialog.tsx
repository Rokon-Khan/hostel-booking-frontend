'use client'

import * as React from 'react'
import { CreditCardIcon, ExternalLinkIcon, LockIcon } from 'lucide-react'
import { toast } from 'sonner'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { Spinner } from '@/components/ui/spinner'
import { formatDate, formatTaka } from '@/lib/format'
import type { Booking } from '@/lib/types'
import { createCheckoutSession } from '@/service/paymentService'

export function PayDialog({
  booking,
  open,
  onOpenChange,
}: {
  booking: Booking | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [processing, setProcessing] = React.useState(false)

  const handlePay = async () => {
    if (!booking) return
    setProcessing(true)
    const res = await createCheckoutSession(booking.id)
    if (res.success && res.data?.url) {
      window.location.href = res.data.url
      return
    }
    setProcessing(false)
    toast.error(res.message || 'Could not start Stripe Checkout session.')
  }

  const hostel = booking?.seat?.room?.hostel
  const room = booking?.seat?.room
  const seat = booking?.seat

  return (
    <Dialog open={open} onOpenChange={(next) => !processing && onOpenChange(next)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              <CreditCardIcon className="size-4" aria-hidden />
            </span>
            Complete your payment
          </DialogTitle>
          <DialogDescription>
            You will be redirected to Stripe Checkout to pay securely. Your seat is confirmed only
            after Stripe&apos;s webhook verifies the charge.
          </DialogDescription>
        </DialogHeader>

        {booking ? (
          <>
            <div className="rounded-2xl bg-muted/60 p-4">
              <p className="text-xs text-muted-foreground">Amount due</p>
              <p className="mt-1 font-display text-3xl font-semibold tracking-tight">
                {formatTaka(booking.totalAmount)}
              </p>
              <Separator className="my-3" />
              <dl className="flex flex-col gap-1.5 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Hostel</dt>
                  <dd className="text-right font-medium">{hostel?.name ?? '—'}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Seat</dt>
                  <dd className="text-right font-medium">
                    Room {room?.roomNumber ?? '—'} · Seat {seat?.label ?? '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Covering</dt>
                  <dd className="text-right font-medium">
                    {booking.months} month{booking.months === 1 ? '' : 's'} from{' '}
                    {formatDate(booking.startDate)}
                  </dd>
                </div>
              </dl>
            </div>

            <Alert className="rounded-xl border-border bg-card">
              <LockIcon />
              <AlertTitle>Secure Stripe Checkout</AlertTitle>
              <AlertDescription>
                Amounts are always computed on the server from the database. Once confirmed, your
                PDF invoice is emailed automatically.
              </AlertDescription>
            </Alert>
          </>
        ) : (
          <p className="text-sm text-muted-foreground">This booking is no longer available.</p>
        )}

        <DialogFooter>
          <Button variant="outline" disabled={processing} onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button disabled={processing || !booking} onClick={handlePay}>
            {processing ? <Spinner /> : <ExternalLinkIcon data-icon="inline-start" />}
            {processing
              ? 'Redirecting to Stripe…'
              : `Pay ${booking ? formatTaka(booking.totalAmount) : ''}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
