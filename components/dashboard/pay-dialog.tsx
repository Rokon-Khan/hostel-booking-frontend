'use client'

import * as React from 'react'
import { CreditCardIcon, LockIcon } from 'lucide-react'

import { useAppStore } from '@/components/providers/app-store'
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
import { bookingDetails } from '@/lib/selectors'

export function PayDialog({
  bookingId,
  open,
  onOpenChange,
}: {
  bookingId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { state, actions } = useAppStore()
  const [processing, setProcessing] = React.useState(false)
  const details = bookingId ? bookingDetails(state, bookingId) : null

  const handlePay = () => {
    if (!bookingId) return
    setProcessing(true)
    window.setTimeout(() => {
      actions.payBooking(bookingId)
      setProcessing(false)
      onOpenChange(false)
    }, 900)
  }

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
            Demo checkout — the real build creates a Stripe Checkout session for this booking and
            redirects you there.
          </DialogDescription>
        </DialogHeader>

        {details ? (
          <>
            <div className="rounded-2xl bg-muted/60 p-4">
              <p className="text-xs text-muted-foreground">Amount due</p>
              <p className="mt-1 font-display text-3xl font-semibold tracking-tight">
                {formatTaka(details.booking.totalAmount)}
              </p>
              <Separator className="my-3" />
              <dl className="flex flex-col gap-1.5 text-sm">
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Hostel</dt>
                  <dd className="text-right font-medium">{details.hostel?.name}</dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Seat</dt>
                  <dd className="text-right font-medium">
                    Room {details.room?.roomNumber} · Seat {details.seat?.label}
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-muted-foreground">Covering</dt>
                  <dd className="text-right font-medium">
                    {details.booking.months} month{details.booking.months === 1 ? '' : 's'} from{' '}
                    {formatDate(details.booking.startDate)}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex items-center gap-3 rounded-xl bg-card px-3.5 py-3 ring-1 ring-foreground/10">
              <span className="grid h-8 w-12 shrink-0 place-items-center rounded-md bg-secondary text-[0.65rem] font-bold tracking-wider text-secondary-foreground">
                VISA
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium">4242 4242 4242 4242</p>
                <p className="text-xs text-muted-foreground">Stripe test card · 12/30 · CVC 123</p>
              </div>
              <LockIcon className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            </div>

            <Alert className="rounded-xl border-border bg-card">
              <LockIcon />
              <AlertTitle>Simulated payment</AlertTitle>
              <AlertDescription>
                No real charge happens. In production, the Stripe webhook is the only thing that
                can mark this booking as paid — never the success page.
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
          <Button disabled={processing || !details} onClick={handlePay}>
            {processing ? <Spinner /> : <LockIcon data-icon="inline-start" />}
            {processing ? 'Confirming…' : `Pay ${details ? formatTaka(details.booking.totalAmount) : ''}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
