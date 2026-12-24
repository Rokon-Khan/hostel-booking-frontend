'use client'

import * as React from 'react'
import { ClipboardListIcon, EyeIcon } from 'lucide-react'

import { BookingDetailDialog } from '@/components/dashboard/booking-detail-dialog'
import { PageHeader } from '@/components/dashboard/page-header'
import {
  DashboardPagination,
  DashboardTableToolbar,
} from '@/components/dashboard/table-controls'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDate, formatTaka } from '@/lib/format'
import type { Booking, PaginationMeta } from '@/lib/types'

const bookingFilters = [
  {
    paramKey: 'status',
    label: 'Filter by status',
    options: [
      { value: 'all', label: 'Any status' },
      { value: 'PENDING', label: 'Pending' },
      { value: 'APPROVED', label: 'Approved' },
      { value: 'PAID', label: 'Paid' },
      { value: 'COMPLETED', label: 'Completed' },
      { value: 'REJECTED', label: 'Rejected' },
      { value: 'CANCELLED', label: 'Cancelled' },
    ],
  },
]

export function AdminBookingsClient({
  bookings,
  meta,
}: {
  bookings: Booking[]
  meta: PaginationMeta
}) {
  const [detail, setDetail] = React.useState<Booking | null>(null)

  return (
    <>
      <PageHeader
        eyebrow="Admin dashboard"
        title="All bookings"
        description="Every application and stay across every hostel on the platform."
      />

      <React.Suspense fallback={null}>
        <DashboardTableToolbar
          searchPlaceholder="Student, email, hostel or booking ID…"
          filters={bookingFilters}
          totalCount={meta.total}
          itemLabel={meta.total === 1 ? 'booking' : 'bookings'}
        />
      </React.Suspense>

      <div className="rounded-2xl bg-card ring-1 ring-foreground/10">
        {bookings.length === 0 ? (
          <Empty className="py-14">
            <EmptyHeader>
              <EmptyMedia variant="icon"><ClipboardListIcon /></EmptyMedia>
              <EmptyTitle className="font-display text-lg">No bookings match</EmptyTitle>
              <EmptyDescription>Adjust your search, status, or date range filter.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Student</TableHead>
                  <TableHead>Hostel &amp; seat</TableHead>
                  <TableHead>Manager</TableHead>
                  <TableHead>Move-in</TableHead>
                  <TableHead className="text-right">Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="pr-5 text-right" />
                </TableRow>
              </TableHeader>
              <TableBody>
                {bookings.map((b) => (
                  <TableRow key={b.id}>
                    <TableCell className="pl-5">
                      <p className="font-medium">{b.student?.fullName ?? '—'}</p>
                      <p className="text-xs text-muted-foreground">{b.student?.email}</p>
                    </TableCell>
                    <TableCell>
                      <p className="font-medium">{b.seat?.room?.hostel?.name ?? '—'}</p>
                      <p className="text-xs text-muted-foreground">
                        Room {b.seat?.room?.roomNumber} · Seat {b.seat?.label}
                      </p>
                    </TableCell>
                    <TableCell className="text-sm">{b.seat?.room?.hostel?.manager?.fullName ?? '—'}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      <p className="text-sm">{formatDate(b.startDate)}</p>
                      <p className="text-xs text-muted-foreground">{b.months} mo</p>
                    </TableCell>
                    <TableCell className="text-right font-medium whitespace-nowrap">{formatTaka(b.totalAmount)}</TableCell>
                    <TableCell><StatusBadge status={b.status} /></TableCell>
                    <TableCell className="pr-5 text-right">
                      <Button variant="ghost" size="icon-sm" onClick={() => setDetail(b)}><EyeIcon /></Button>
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

      <BookingDetailDialog booking={detail} open={!!detail} onOpenChange={(o) => !o && setDetail(null)} />
    </>
  )
}
