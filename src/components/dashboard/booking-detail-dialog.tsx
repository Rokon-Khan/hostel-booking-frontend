'use client'

import { CheckCircle2Icon, CircleDashedIcon, CreditCardIcon, XCircleIcon } from 'lucide-react'

import { useAppStore } from '@/components/providers/app-store'
import { StatusBadge } from '@/components/shared/status-badge'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Separator } from '@/components/ui/separator'
import { formatDate, formatDateTime, formatTaka } from '@/lib/format'
import { bookingDetails } from '@/lib/selectors'
import { cn } from '@/lib/utils'

function TimelineRow({
  title,
  detail,
  done,
  failed = false,
}: {
  title: string
  detail?: string | null
  done: boolean
  failed?: boolean
}) {
  return (
    <li className="relative flex gap-3 pb-4 last:pb-0">
      <span
        className={cn(
          'relative z-10 mt-0.5 grid size-5 shrink-0 place-items-center rounded-full',
          done
            ? failed
              ? 'bg-destructive/15 text-destructive'
              : 'bg-primary/12 text-primary'
            : 'text-muted-foreground/60',
        )}
      >
        {done ? (
          failed ? (
            <XCircleIcon className="size-4.5" aria-hidden />
          ) : (
            <CheckCircle2Icon className="size-4.5" aria-hidden />
          )
        ) : (
          <CircleDashedIcon className="size-4.5" aria-hidden />
        )}
      </span>
      <div className="min-w-0 flex-1">
        <p className={cn('text-sm font-medium', !done && 'text-muted-foreground')}>{title}</p>
        {detail && <p className="mt-0.5 text-xs/relaxed text-muted-foreground">{detail}</p>}
      </div>
    </li>
  )
}

export function BookingDetailDialog({
  bookingId,
  open,
  onOpenChange,
}: {
  bookingId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { state } = useAppStore()
  const details = bookingId ? bookingDetails(state, bookingId) : null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[88dvh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Booking details</DialogTitle>
          <DialogDescription>
            {details?.hostel
              ? `${details.hostel.name} · Room ${details.room?.roomNumber ?? '—'} · Seat ${details.seat?.label ?? '—'}`
              : 'This booking is no longer available.'}
          </DialogDescription>
        </DialogHeader>

        {details && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={details.booking.status} />
              <span className="text-xs text-muted-foreground">
                Booking #{details.booking.id.replace(/^b-/, '')}
              </span>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                Progress
              </h3>
              <ol className="mt-3">
                <TimelineRow
                  title="Application submitted"
                  detail={formatDateTime(details.booking.createdAt)}
                  done
                />
                {details.booking.status === 'REJECTED' ? (
                  <TimelineRow
                    title="Rejected by manager"
                    detail={`${formatDateTime(details.booking.approvedAt ?? details.booking.updatedAt)} — ${details.booking.rejectionReason ?? 'No reason given.'}`}
                    done
                    failed
                  />
                ) : (
                  <TimelineRow
                    title="Manager review"
                    detail={
                      details.booking.approvedAt
                        ? `Approved ${formatDateTime(details.booking.approvedAt)}${details.booking.paymentDueAt ? ` · payment due ${formatDateTime(details.booking.paymentDueAt)}` : ''}`
                        : 'Waiting for the hostel manager to respond.'
                    }
                    done={!!details.booking.approvedAt}
                  />
                )}
                {details.booking.status !== 'REJECTED' && (
                  <TimelineRow
                    title="Payment confirmed"
                    detail={
                      details.booking.paidAt
                        ? `${formatTaka(details.booking.totalAmount)} paid on ${formatDateTime(details.booking.paidAt)}`
                        : 'Secure Stripe Checkout opens after approval.'
                    }
                    done={!!details.booking.paidAt}
                  />
                )}
                {details.booking.status === 'CANCELLED' ? (
                  <TimelineRow
                    title="Cancelled"
                    detail={`${formatDateTime(details.booking.cancelledAt ?? details.booking.updatedAt)} — ${details.booking.cancelReason ?? 'Cancelled.'}`}
                    done
                    failed
                  />
                ) : (
                  <TimelineRow
                    title="Stay completed at check-out"
                    detail={
                      details.booking.completedAt
                        ? formatDateTime(details.booking.completedAt)
                        : 'The manager marks this once you check out.'
                    }
                    done={!!details.booking.completedAt}
                  />
                )}
              </ol>
            </div>

            <Separator />

            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">Student</dt>
                <dd className="mt-0.5 font-medium">{details.student?.name ?? '—'}</dd>
                <dd className="text-xs text-muted-foreground">{details.student?.email}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Hostel</dt>
                <dd className="mt-0.5 font-medium">{details.hostel?.name ?? '—'}</dd>
                <dd className="text-xs text-muted-foreground">
                  {details.hostel ? `${details.hostel.area}, ${details.hostel.city}` : ''}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Move-in date</dt>
                <dd className="mt-0.5 font-medium">{formatDate(details.booking.startDate)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Duration</dt>
                <dd className="mt-0.5 font-medium">
                  {details.booking.months} month{details.booking.months === 1 ? '' : 's'}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Monthly rent (locked)</dt>
                <dd className="mt-0.5 font-medium">{formatTaka(details.booking.monthlyRent)}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">Total amount</dt>
                <dd className="mt-0.5 font-display text-base font-semibold">
                  {formatTaka(details.booking.totalAmount)}
                </dd>
              </div>
            </dl>

            {details.booking.note && (
              <div className="rounded-xl bg-muted/60 p-3">
                <p className="text-xs font-medium text-muted-foreground">Student note</p>
                <p className="mt-1 text-sm/relaxed">{details.booking.note}</p>
              </div>
            )}

            {details.booking.rejectionReason && (
              <div className="rounded-xl bg-destructive/8 p-3 ring-1 ring-destructive/20">
                <p className="text-xs font-medium text-destructive">Rejection reason</p>
                <p className="mt-1 text-sm/relaxed">{details.booking.rejectionReason}</p>
              </div>
            )}

            {details.booking.cancelReason && (
              <div className="rounded-xl bg-muted/60 p-3">
                <p className="text-xs font-medium text-muted-foreground">Cancellation reason</p>
                <p className="mt-1 text-sm/relaxed">{details.booking.cancelReason}</p>
              </div>
            )}

            {details.payments.length > 0 && (
              <div>
                <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                  <CreditCardIcon className="size-3.5" aria-hidden />
                  Payment attempts
                </h3>
                <ul className="mt-2 flex flex-col gap-2">
                  {details.payments.map((payment) => (
                    <li
                      key={payment.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-card p-3 ring-1 ring-foreground/10"
                    >
                      <div>
                        <p className="text-sm font-medium">{formatTaka(payment.amount)}</p>
                        <p className="mt-0.5 font-mono text-[0.68rem] text-muted-foreground">
                          {payment.stripeSessionId}
                        </p>
                      </div>
                      <StatusBadge status={payment.status} kind="payment" />
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}
