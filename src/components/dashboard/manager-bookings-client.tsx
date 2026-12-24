'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { CheckCheckIcon, CheckIcon, ClipboardListIcon, EyeIcon, XIcon } from 'lucide-react'
import { toast } from 'sonner'

import { BookingDetailDialog } from '@/components/dashboard/booking-detail-dialog'
import { PageHeader } from '@/components/dashboard/page-header'
import { RejectDialog } from '@/components/dashboard/reject-dialog'
import {
  DashboardPagination,
  DashboardTableToolbar,
} from '@/components/dashboard/table-controls'
import { StatusBadge } from '@/components/shared/status-badge'
import { UserAvatar } from '@/components/shared/user-avatar'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { useMounted } from '@/hooks/use-mounted'
import { formatCountdown, formatDate, formatTaka, timeAgo } from '@/lib/format'
import type { Booking, PaginationMeta } from '@/lib/types'
import { approveBooking, completeBooking } from '@/service/bookingService'

const bookingFilters = [
  {
    paramKey: 'status',
    label: 'Filter by status',
    options: [
      { value: 'all', label: 'All statuses' },
      { value: 'PENDING', label: 'Pending' },
      { value: 'APPROVED', label: 'Awaiting payment' },
      { value: 'PAID', label: 'Staying (Paid)' },
      { value: 'COMPLETED', label: 'Completed' },
      { value: 'REJECTED', label: 'Rejected' },
      { value: 'CANCELLED', label: 'Cancelled' },
    ],
    className: 'h-9 w-44 rounded-xl bg-card',
  },
]

export function ManagerBookingsClient({
  bookings,
  meta,
}: {
  bookings: Booking[]
  meta: PaginationMeta
}) {
  const router = useRouter()
  const mounted = useMounted()
  const [rejectId, setRejectId] = React.useState<string | null>(null)
  const [detailBooking, setDetailBooking] = React.useState<Booking | null>(null)
  const [completeId, setCompleteId] = React.useState<string | null>(null)

  const handleApprove = async (id: string) => {
    const res = await approveBooking(id)
    if (res.success) {
      toast.success('Application approved!')
      router.refresh()
    } else {
      toast.error(res.message || 'Could not approve.')
    }
  }

  const handleComplete = async () => {
    if (!completeId) return
    const res = await completeBooking(completeId)
    setCompleteId(null)
    if (res.success) {
      toast.success('Stay marked completed!')
      router.refresh()
    } else {
      toast.error(res.message || 'Could not complete stay.')
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Manager dashboard"
        title="Applications"
        description="Approve to open a 48-hour Stripe payment window, reject with a reason, or complete stays at check-out."
      />

      <React.Suspense fallback={null}>
        <DashboardTableToolbar
          searchPlaceholder="Student, email, hostel or ID…"
          filters={bookingFilters}
          totalCount={meta.total}
          itemLabel={meta.total === 1 ? 'application' : 'applications'}
        />
      </React.Suspense>

      <div className="rounded-2xl bg-card ring-1 ring-foreground/10">
        {bookings.length === 0 ? (
          <Empty className="py-14">
            <EmptyHeader>
              <EmptyMedia variant="icon"><ClipboardListIcon /></EmptyMedia>
              <EmptyTitle className="font-display text-lg">No applications match</EmptyTitle>
              <EmptyDescription>Try another status, search query, or date range.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Student</TableHead>
                  <TableHead>Hostel &amp; seat</TableHead>
                  <TableHead>Move-in</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-5 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((b) => (
                  <TableRow key={b.id} className="align-top">
                    <TableCell className="pl-5">
                      <div className="flex items-center gap-3">
                        <UserAvatar name={b.student?.fullName ?? 'Student'} src={b.student?.profilePhoto} className="size-8" />
                        <div className="min-w-0">
                          <p className="truncate font-medium">{b.student?.fullName ?? 'Student'}</p>
                          <p className="truncate text-xs text-muted-foreground">{b.student?.university ?? b.student?.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <p className="font-medium">{b.seat?.room?.hostel?.name ?? '—'}</p>
                      <p className="text-xs text-muted-foreground">
                        Room {b.seat?.room?.roomNumber} · Seat {b.seat?.label} · {timeAgo(b.createdAt)}
                      </p>
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <p className="text-sm">{formatDate(b.startDate)}</p>
                      <p className="text-xs text-muted-foreground">{b.months} mo</p>
                    </TableCell>
                    <TableCell className="text-right font-medium whitespace-nowrap">{formatTaka(b.totalAmount)}</TableCell>
                    <TableCell>
                      <div className="flex flex-col items-start gap-1">
                        <StatusBadge status={b.status} />
                        {b.status === 'APPROVED' && b.paymentDueAt && (
                          <span className="text-xs text-muted-foreground">
                            {mounted ? formatCountdown(b.paymentDueAt) : 'Open'}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="pr-5">
                      <div className="flex justify-end gap-1.5">
                        {b.status === 'PENDING' && (
                          <>
                            <Button size="sm" className="rounded-lg" onClick={() => handleApprove(b.id)}>
                              <CheckIcon data-icon="inline-start" /> Approve
                            </Button>
                            <Button size="sm" variant="outline" className="rounded-lg text-destructive" onClick={() => setRejectId(b.id)}>
                              <XIcon data-icon="inline-start" /> Reject
                            </Button>
                          </>
                        )}
                        {b.status === 'PAID' && (
                          <Button size="sm" variant="outline" className="rounded-lg" onClick={() => setCompleteId(b.id)}>
                            <CheckCheckIcon data-icon="inline-start" /> Complete
                          </Button>
                        )}
                        <Button size="icon-sm" variant="ghost" onClick={() => setDetailBooking(b)}>
                          <EyeIcon />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        <React.Suspense fallback={null}>
          <DashboardPagination meta={meta} />
        </React.Suspense>
      </div>

      <RejectDialog bookingId={rejectId} open={!!rejectId} onOpenChange={(o) => !o && setRejectId(null)} onSuccess={() => router.refresh()} />

      <AlertDialog open={!!completeId} onOpenChange={(o) => !o && setCompleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Complete this stay?</AlertDialogTitle>
            <AlertDialogDescription>The seat will become available for new applications.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Not yet</AlertDialogCancel>
            <AlertDialogAction onClick={handleComplete}>Mark completed</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <BookingDetailDialog booking={detailBooking} open={!!detailBooking} onOpenChange={(o) => !o && setDetailBooking(null)} />
    </>
  )
}
