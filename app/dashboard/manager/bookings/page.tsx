'use client'

import * as React from 'react'
import { CheckCheckIcon, CheckIcon, ClipboardListIcon, EyeIcon, SearchIcon, XIcon } from 'lucide-react'

import { BookingDetailDialog } from '@/components/dashboard/booking-detail-dialog'
import { useMounted } from '@/hooks/use-mounted'
import { PageHeader } from '@/components/dashboard/page-header'
import { RejectDialog } from '@/components/dashboard/reject-dialog'
import { useAppStore } from '@/components/providers/app-store'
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
import { Input } from '@/components/ui/input'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatCountdown, formatDate, formatTaka, timeAgo } from '@/lib/format'
import { bookingDetails, isOverdue, managerBookingIds } from '@/lib/selectors'
import type { Booking } from '@/lib/types'

type TabKey = 'pending' | 'approved' | 'paid' | 'history' | 'all'

const tabFilters: Record<TabKey, (booking: Booking) => boolean> = {
  pending: (booking) => booking.status === 'PENDING',
  approved: (booking) => booking.status === 'APPROVED',
  paid: (booking) => booking.status === 'PAID',
  history: (booking) => ['COMPLETED', 'REJECTED', 'CANCELLED'].includes(booking.status),
  all: () => true,
}

const tabLabels: Record<TabKey, string> = {
  pending: 'Pending',
  approved: 'Awaiting payment',
  paid: 'Staying',
  history: 'History',
  all: 'All',
}

export default function ManagerApplicationsPage() {
  const { state, currentUser, actions } = useAppStore()
  const [tab, setTab] = React.useState<TabKey>('pending')
  const [query, setQuery] = React.useState('')
  const [rejectId, setRejectId] = React.useState<string | null>(null)
  const [detailId, setDetailId] = React.useState<string | null>(null)
  const [completeId, setCompleteId] = React.useState<string | null>(null)
  const mounted = useMounted()

  if (!currentUser) return null

  const bookingIds = managerBookingIds(state, currentUser.id)
  const all = state.bookings
    .filter((booking) => bookingIds.has(booking.id))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const needle = query.trim().toLowerCase()
  const visible = all.filter(tabFilters[tab]).filter((booking) => {
    if (!needle) return true
    const info = bookingDetails(state, booking.id)
    return [info?.student?.name, info?.student?.email, info?.hostel?.name]
      .join(' ')
      .toLowerCase()
      .includes(needle)
  })

  const completeInfo = completeId ? bookingDetails(state, completeId) : null

  return (
    <>
      <PageHeader
        eyebrow="Manager dashboard"
        title="Applications"
        description="Approve a pending request to open a 48-hour payment window, reject with a clear reason, and complete stays at check-out."
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs value={tab} onValueChange={(value) => setTab(value as TabKey)}>
          <TabsList className="h-9 flex-wrap rounded-xl p-1">
            {(Object.keys(tabLabels) as TabKey[]).map((key) => (
              <TabsTrigger key={key} value={key} className="rounded-lg px-3 text-sm">
                {tabLabels[key]} ({all.filter(tabFilters[key]).length})
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
        <div className="relative w-full sm:w-64">
          <SearchIcon
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <label htmlFor="application-search" className="sr-only">
            Search applications
          </label>
          <Input
            id="application-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Student or hostel…"
            className="h-9 rounded-xl bg-card pl-9"
          />
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-card ring-1 ring-foreground/10">
        {visible.length === 0 ? (
          <Empty className="py-14">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ClipboardListIcon />
              </EmptyMedia>
              <EmptyTitle className="font-display text-lg">
                {tab === 'pending' ? 'No pending applications' : 'Nothing in this view'}
              </EmptyTitle>
              <EmptyDescription>
                {tab === 'pending'
                  ? 'When a student applies for a seat in one of your hostels, the request appears here for review.'
                  : 'Try another tab or clear the search to see more applications.'}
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
                  <TableHead>Move-in</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-5 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {visible.map((booking) => {
                  const info = bookingDetails(state, booking.id)
                  const overdue = isOverdue(booking)
                  return (
                    <TableRow key={booking.id} className="align-top">
                      <TableCell className="pl-5">
                        <div className="flex items-center gap-3">
                          <UserAvatar name={info?.student?.name ?? 'Student'} className="size-8" />
                          <div className="min-w-0">
                            <p className="truncate font-medium">{info?.student?.name ?? 'Student'}</p>
                            <p className="truncate text-xs text-muted-foreground">
                              {info?.student?.university ?? info?.student?.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="font-medium">{info?.hostel?.name ?? '—'}</p>
                        <p className="text-xs text-muted-foreground">
                          Room {info?.room?.roomNumber} · Seat {info?.seat?.label} · applied{' '}
                          {timeAgo(booking.createdAt)}
                        </p>
                      </TableCell>
                      <TableCell className="whitespace-nowrap">
                        <p className="text-sm">{formatDate(booking.startDate)}</p>
                        <p className="text-xs text-muted-foreground">
                          {booking.months} month{booking.months === 1 ? '' : 's'}
                        </p>
                      </TableCell>
                      <TableCell className="text-right font-medium whitespace-nowrap">
                        {formatTaka(booking.totalAmount)}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col items-start gap-1">
                          <StatusBadge status={booking.status} />
                          {booking.status === 'APPROVED' && booking.paymentDueAt && (
                            <span
                              className={
                                overdue
                                  ? 'text-xs font-medium text-destructive'
                                  : 'text-xs text-muted-foreground'
                              }
                            >
                              {mounted ? formatCountdown(booking.paymentDueAt) : 'Open'}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="pr-5">
                        <div className="flex justify-end gap-1.5">
                          {booking.status === 'PENDING' && (
                            <>
                              <Button
                                size="sm"
                                className="rounded-lg"
                                onClick={() => actions.approveBooking(booking.id)}
                              >
                                <CheckIcon data-icon="inline-start" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
                                onClick={() => setRejectId(booking.id)}
                              >
                                <XIcon data-icon="inline-start" />
                                Reject
                              </Button>
                            </>
                          )}
                          {booking.status === 'PAID' && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="rounded-lg"
                              onClick={() => setCompleteId(booking.id)}
                            >
                              <CheckCheckIcon data-icon="inline-start" />
                              Complete stay
                            </Button>
                          )}
                          <Button
                            size="icon-sm"
                            variant="ghost"
                            aria-label={`View details for ${info?.student?.name ?? 'booking'}`}
                            onClick={() => setDetailId(booking.id)}
                          >
                            <EyeIcon />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      <RejectDialog
        bookingId={rejectId}
        open={rejectId !== null}
        onOpenChange={(open) => !open && setRejectId(null)}
      />

      <AlertDialog open={completeId !== null} onOpenChange={(open) => !open && setCompleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Complete this stay?</AlertDialogTitle>
            <AlertDialogDescription>
              {completeInfo?.student
                ? `${completeInfo.student.name} at ${completeInfo.hostel?.name} (Room ${completeInfo.room?.roomNumber} · Seat ${completeInfo.seat?.label}). Mark this after check-out — the seat becomes available again.`
                : 'Mark this paid booking as completed at check-out.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Not yet</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (completeId) actions.completeBooking(completeId)
                setCompleteId(null)
              }}
            >
              Mark as completed
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <BookingDetailDialog
        bookingId={detailId}
        open={detailId !== null}
        onOpenChange={(open) => !open && setDetailId(null)}
      />
    </>
  )
}
