'use client'

import * as React from 'react'
import { EyeIcon } from 'lucide-react'

import { BookingDetailDialog } from '@/components/dashboard/booking-detail-dialog'
import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDate, formatTaka } from '@/lib/format'
import type { Booking } from '@/lib/types'

export function AdminBookingsClient({ bookings }: { bookings: Booking[] }) {
  const [detail, setDetail] = React.useState<Booking | null>(null)

  return (
    <>
      <PageHeader
        eyebrow="Admin dashboard"
        title="All bookings"
        description="Every application and stay across every hostel on the platform."
      />

      <div className="rounded-2xl bg-card ring-1 ring-foreground/10">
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
      </div>

      <BookingDetailDialog booking={detail} open={!!detail} onOpenChange={(o) => !o && setDetail(null)} />
    </>
  )
}
