'use client'

import * as React from 'react'
import { ChevronLeftIcon, ChevronRightIcon, ClipboardListIcon, EyeIcon, SearchIcon } from 'lucide-react'

import { BookingDetailDialog } from '@/components/dashboard/booking-detail-dialog'
import { PageHeader } from '@/components/dashboard/page-header'
import { useAppStore } from '@/components/providers/app-store'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { bookingStatusShort, formatDate, formatTaka } from '@/lib/format'
import { bookingDetails } from '@/lib/selectors'
import type { BookingStatus } from '@/lib/types'

const PAGE_SIZE = 10

const statusItems = [
  { value: 'all', label: 'Any status' },
  ...(
    ['PENDING', 'APPROVED', 'PAID', 'COMPLETED', 'REJECTED', 'CANCELLED'] as BookingStatus[]
  ).map((status) => ({ value: status, label: bookingStatusShort[status] })),
]

export default function AdminBookingsPage() {
  const { state } = useAppStore()
  const [query, setQuery] = React.useState('')
  const [statusFilter, setStatusFilter] = React.useState('all')
  const [page, setPage] = React.useState(1)
  const [detailId, setDetailId] = React.useState<string | null>(null)

  const needle = query.trim().toLowerCase()
  const filtered = state.bookings
    .filter((booking) => {
      if (statusFilter !== 'all' && booking.status !== statusFilter) return false
      if (!needle) return true
      const info = bookingDetails(state, booking.id)
      return [info?.student?.name, info?.student?.email, info?.hostel?.name, booking.id]
        .join(' ')
        .toLowerCase()
        .includes(needle)
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  return (
    <>
      <PageHeader
        eyebrow="Admin dashboard"
        title="All bookings"
        description="Every application and stay across every hostel, with the seat, student, manager and payment trail behind it."
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <SearchIcon
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <label htmlFor="admin-booking-search" className="sr-only">
            Search bookings
          </label>
          <Input
            id="admin-booking-search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(1)
            }}
            placeholder="Student, hostel or booking id…"
            className="h-9 rounded-xl bg-card pl-9"
          />
        </div>
        <Select
          items={statusItems}
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter(value ?? 'all')
            setPage(1)
          }}
        >
          <SelectTrigger className="h-9 w-40 rounded-xl bg-card" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {statusItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <p className="ml-auto text-sm text-muted-foreground" aria-live="polite">
          {filtered.length} booking{filtered.length === 1 ? '' : 's'}
        </p>
      </div>

      <div className="mt-4 rounded-2xl bg-card ring-1 ring-foreground/10">
        {rows.length === 0 ? (
          <Empty className="py-14">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ClipboardListIcon />
              </EmptyMedia>
              <EmptyTitle className="font-display text-lg">No bookings match</EmptyTitle>
              <EmptyDescription>Adjust the search or status filter to see more.</EmptyDescription>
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
                  <TableHead className="pr-5 text-right">
                    <span className="sr-only">Details</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((booking) => {
                  const info = bookingDetails(state, booking.id)
                  const manager = info?.hostel
                    ? state.users.find((user) => user.id === info.hostel?.managerId)
                    : undefined
                  return (
                    <TableRow key={booking.id}>
                      <TableCell className="pl-5">
                        <p className="font-medium">{info?.student?.name ?? '—'}</p>
                        <p className="text-xs text-muted-foreground">{info?.student?.email}</p>
                      </TableCell>
                      <TableCell>
                        <p className="font-medium">{info?.hostel?.name ?? '—'}</p>
                        <p className="text-xs text-muted-foreground">
                          Room {info?.room?.roomNumber ?? '—'} · Seat {info?.seat?.label ?? '—'} ·{' '}
                          {info?.hostel?.city}
                        </p>
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap">{manager?.name ?? '—'}</TableCell>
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
                        <StatusBadge status={booking.status} />
                      </TableCell>
                      <TableCell className="pr-5 text-right">
                        <Button
                          variant="ghost"
                          size="icon-sm"
                          aria-label="View booking details"
                          onClick={() => setDetailId(booking.id)}
                        >
                          <EyeIcon />
                        </Button>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 px-5 py-3">
            <p className="text-xs text-muted-foreground">
              Showing {(currentPage - 1) * PAGE_SIZE + 1}–
              {Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}
            </p>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Previous page"
                disabled={currentPage === 1}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
              >
                <ChevronLeftIcon />
              </Button>
              <span className="px-2 text-sm tabular-nums">
                {currentPage} / {totalPages}
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Next page"
                disabled={currentPage === totalPages}
                onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
              >
                <ChevronRightIcon />
              </Button>
            </div>
          </div>
        )}
      </div>

      <BookingDetailDialog
        bookingId={detailId}
        open={detailId !== null}
        onOpenChange={(open) => !open && setDetailId(null)}
      />
    </>
  )
}
