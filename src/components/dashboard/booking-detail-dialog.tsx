'use client'

import { DownloadIcon } from 'lucide-react'

import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { formatDate, formatDateTime, formatTaka } from '@/lib/format'
import type { Booking } from '@/lib/types'

export function BookingDetailDialog({
  booking,
  open,
  onOpenChange,
}: {
  booking: Booking | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const hostel = booking?.seat?.room?.hostel
  const room = booking?.seat?.room
  const seat = booking?.seat
  const latestPayment = booking?.payments?.[0]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Booking details</DialogTitle>
          <DialogDescription>
            {hostel ? `${hostel.name} · Room ${room?.roomNumber} · Seat ${seat?.label}` : 'Application summary'}
          </DialogDescription>
        </DialogHeader>

        {booking ? (
          <div className="flex flex-col gap-4 text-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs text-muted-foreground">{booking.id}</span>
              <StatusBadge status={booking.status} />
            </div>

            <dl className="grid grid-cols-2 gap-3 rounded-xl bg-muted/50 p-4">
              <div>
                <dt className="text-xs text-muted-foreground">Student</dt>
                <dd className="font-medium">{booking.student?.fullName ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Email</dt>
                <dd className="truncate">{booking.student?.email ?? '—'}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Move-in date</dt>
                <dd className="font-medium">{formatDate(booking.startDate)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Duration</dt>
                <dd className="font-medium">
                  {booking.months} month{booking.months === 1 ? '' : 's'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Monthly rent snapshot</dt>
                <dd className="font-medium">{formatTaka(booking.monthlyRent)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Total amount</dt>
                <dd className="font-display text-lg font-semibold">
                  {formatTaka(booking.totalAmount)}
                </dd>
              </div>
            </dl>

            {booking.note && (
              <div>
                <p className="text-xs font-medium text-muted-foreground">Student note</p>
                <p className="mt-1 rounded-xl border border-border p-3">{booking.note}</p>
              </div>
            )}

            {booking.rejectionReason && (
              <div className="rounded-xl bg-destructive/10 p-3">
                <p className="text-xs font-semibold text-destructive">Rejection reason</p>
                <p className="mt-0.5">{booking.rejectionReason}</p>
              </div>
            )}

            {booking.cancelReason && (
              <div className="rounded-xl bg-muted p-3">
                <p className="text-xs font-semibold">Cancellation note</p>
                <p className="mt-0.5 text-muted-foreground">{booking.cancelReason}</p>
              </div>
            )}

            <Separator />

            <dl className="flex flex-col gap-1.5 text-xs text-muted-foreground">
              <div className="flex justify-between">
                <dt>Applied</dt>
                <dd>{formatDateTime(booking.createdAt)}</dd>
              </div>
              {booking.approvedAt && (
                <div className="flex justify-between">
                  <dt>Approved</dt>
                  <dd>{formatDateTime(booking.approvedAt)}</dd>
                </div>
              )}
              {booking.paymentDueAt && booking.status === 'APPROVED' && (
                <div className="flex justify-between">
                  <dt>Payment deadline</dt>
                  <dd className="font-medium text-foreground">{formatDateTime(booking.paymentDueAt)}</dd>
                </div>
              )}
              {booking.paidAt && (
                <div className="flex justify-between">
                  <dt>Paid</dt>
                  <dd>{formatDateTime(booking.paidAt)}</dd>
                </div>
              )}
              {booking.completedAt && (
                <div className="flex justify-between">
                  <dt>Completed</dt>
                  <dd>{formatDateTime(booking.completedAt)}</dd>
                </div>
              )}
            </dl>

            {latestPayment?.invoice && (
              <Button
                variant="outline"
                className="w-full rounded-xl"
                render={<a href={`/api/invoices/${latestPayment.invoice.id}/pdf`} />}
              >
                <DownloadIcon data-icon="inline-start" />
                Download invoice ({latestPayment.invoice.invoiceNumber})
              </Button>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">Booking not found.</p>
        )}
      </DialogContent>
    </Dialog>
  )
}
