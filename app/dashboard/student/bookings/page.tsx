'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  CalendarClockIcon,
  ClockIcon,
  CreditCardIcon,
  EyeIcon,
  PencilIcon,
  SearchIcon,
  Trash2Icon,
  XCircleIcon,
} from 'lucide-react'

import { BookingDetailDialog } from '@/components/dashboard/booking-detail-dialog'
import { useMounted } from '@/hooks/use-mounted'
import { PageHeader } from '@/components/dashboard/page-header'
import { PayDialog } from '@/components/dashboard/pay-dialog'
import { useAppStore } from '@/components/providers/app-store'
import { StatusBadge } from '@/components/shared/status-badge'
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import {
  formatCountdown,
  formatDate,
  formatDateTime,
  formatTaka,
  toDateInput,
} from '@/lib/format'
import { bookingDetails } from '@/lib/selectors'
import type { Booking } from '@/lib/types'
import { ButtonLink } from '@/components/shared/button-link'

const monthItems = Array.from({ length: 12 }, (_, index) => ({
  value: String(index + 1),
  label: `${index + 1} month${index === 0 ? '' : 's'}`,
}))

type TabKey = 'all' | 'active' | 'history'

const tabFilters: Record<TabKey, (booking: Booking) => boolean> = {
  all: () => true,
  active: (booking) => ['PENDING', 'APPROVED', 'PAID'].includes(booking.status),
  history: (booking) => ['COMPLETED', 'REJECTED', 'CANCELLED'].includes(booking.status),
}

export default function StudentBookingsPage() {
  const { state, currentUser, actions } = useAppStore()
  const [tab, setTab] = React.useState<TabKey>('all')
  const [payId, setPayId] = React.useState<string | null>(null)
  const [detailId, setDetailId] = React.useState<string | null>(null)
  const [editId, setEditId] = React.useState<string | null>(null)
  const [cancelId, setCancelId] = React.useState<string | null>(null)
  const [deleteId, setDeleteId] = React.useState<string | null>(null)
  const mounted = useMounted()

  const [editStartDate, setEditStartDate] = React.useState('')
  const [editMonths, setEditMonths] = React.useState(6)
  const [editNote, setEditNote] = React.useState('')

  if (!currentUser) return null

  const myBookings = state.bookings
    .filter((booking) => booking.studentId === currentUser.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const visible = myBookings.filter(tabFilters[tab])
  const todayInput = toDateInput(new Date())

  const openEdit = (booking: Booking) => {
    setEditId(booking.id)
    setEditStartDate(toDateInput(booking.startDate))
    setEditMonths(booking.months)
    setEditNote(booking.note ?? '')
  }

  const saveEdit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!editId) return
    const result = actions.updatePendingBooking(editId, {
      startDate: editStartDate,
      months: editMonths,
      note: editNote,
    })
    if (result.ok) setEditId(null)
  }

  const hasPayments = (bookingId: string) =>
    state.payments.some((payment) => payment.bookingId === bookingId)

  return (
    <>
      <PageHeader
        eyebrow="Student dashboard"
        title="My bookings"
        description="Every application and stay in one timeline. Edit while pending, pay once approved, and keep past receipts for your records."
        actions={
          <ButtonLink variant="outline" className="rounded-xl" href="/hostels">
            <SearchIcon data-icon="inline-start" />
            Browse hostels</ButtonLink>
        }
      />

      <Tabs value={tab} onValueChange={(value) => setTab(value as TabKey)}>
        <TabsList className="h-9 rounded-xl p-1">
          <TabsTrigger value="all" className="rounded-lg px-3 text-sm">
            All ({myBookings.length})
          </TabsTrigger>
          <TabsTrigger value="active" className="rounded-lg px-3 text-sm">
            Active ({myBookings.filter(tabFilters.active).length})
          </TabsTrigger>
          <TabsTrigger value="history" className="rounded-lg px-3 text-sm">
            History ({myBookings.filter(tabFilters.history).length})
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {visible.length === 0 ? (
        <Empty className="mt-5 border border-dashed border-border bg-card/50 py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <CalendarClockIcon />
            </EmptyMedia>
            <EmptyTitle className="font-display text-lg">
              {tab === 'active' ? 'No active bookings' : 'Nothing here yet'}
            </EmptyTitle>
            <EmptyDescription>
              {tab === 'active'
                ? 'Apply for an open seat and it will show up here while it waits for approval.'
                : 'Once you apply for a seat, your applications and past stays are listed here.'}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <ButtonLink href="/hostels">Find a hostel</ButtonLink>
          </EmptyContent>
        </Empty>
      ) : (
        <ul className="mt-5 flex flex-col gap-4">
          {visible.map((booking) => {
            const info = bookingDetails(state, booking.id)
            const hostel = info?.hostel
            const isApproved = booking.status === 'APPROVED'
            const isPending = booking.status === 'PENDING'
            const canDelete =
              ['REJECTED', 'CANCELLED'].includes(booking.status) && !hasPayments(booking.id)

            return (
              <li
                key={booking.id}
                className="rounded-2xl bg-card ring-1 ring-foreground/10"
              >
                <div className="flex flex-col gap-4 p-4 sm:p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <Link
                        href={hostel ? `/hostels/${hostel.id}` : '/hostels'}
                        className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted"
                      >
                        {hostel?.imageUrl && (
                          <Image
                            src={hostel.imageUrl}
                            alt=""
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        )}
                      </Link>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={hostel ? `/hostels/${hostel.id}` : '/hostels'}
                            className="font-display text-lg leading-tight font-semibold hover:text-primary"
                          >
                            {hostel?.name ?? 'Hostel removed'}
                          </Link>
                          <StatusBadge status={booking.status} />
                        </div>
                        <p className="mt-1 text-sm text-muted-foreground">
                          Room {info?.room?.roomNumber ?? '—'} · Seat {info?.seat?.label ?? '—'} ·{' '}
                          {hostel ? `${hostel.area}, ${hostel.city}` : ''}
                        </p>
                      </div>
                    </div>
                    <p className="font-display text-xl font-semibold whitespace-nowrap">
                      {formatTaka(booking.totalAmount)}
                    </p>
                  </div>

                  <dl className="grid grid-cols-2 gap-x-4 gap-y-2 rounded-xl bg-muted/50 p-3 text-sm sm:grid-cols-4">
                    <div>
                      <dt className="text-xs text-muted-foreground">Move-in</dt>
                      <dd className="mt-0.5 font-medium">{formatDate(booking.startDate)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Duration</dt>
                      <dd className="mt-0.5 font-medium">
                        {booking.months} month{booking.months === 1 ? '' : 's'}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Monthly rent</dt>
                      <dd className="mt-0.5 font-medium">{formatTaka(booking.monthlyRent)}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Applied</dt>
                      <dd suppressHydrationWarning className="mt-0.5 font-medium">
                        {formatDateTime(booking.createdAt)}
                      </dd>
                    </div>
                  </dl>

                  {isApproved && booking.paymentDueAt && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-info/10 p-3 ring-1 ring-info/25">
                      <p className="flex items-center gap-2 text-sm font-medium">
                        <ClockIcon className="size-4 text-info" aria-hidden />
                        Approved — {mounted ? formatCountdown(booking.paymentDueAt) : 'payment window open'} to pay
                        <span className="hidden font-normal text-muted-foreground sm:inline">
                          {mounted ? `(before ${formatDateTime(booking.paymentDueAt)})` : ''}
                        </span>
                      </p>
                      <Button size="sm" className="rounded-lg" onClick={() => setPayId(booking.id)}>
                        <CreditCardIcon data-icon="inline-start" />
                        Pay now
                      </Button>
                    </div>
                  )}

                  {booking.status === 'REJECTED' && booking.rejectionReason && (
                    <p className="rounded-xl bg-destructive/8 p-3 text-sm ring-1 ring-destructive/20">
                      <span className="font-medium text-destructive">Manager&apos;s reason: </span>
                      {booking.rejectionReason}
                    </p>
                  )}

                  {(booking.status === 'CANCELLED' || booking.status === 'REJECTED') &&
                    booking.rejectionReason === null &&
                    booking.cancelReason && (
                      <p className="rounded-xl bg-muted/60 p-3 text-sm">
                        <span className="font-medium">Cancellation note: </span>
                        {booking.cancelReason}
                      </p>
                    )}

                  {booking.status === 'PAID' && booking.paidAt && (
                    <p suppressHydrationWarning className="rounded-xl bg-success/10 p-3 text-sm ring-1 ring-success/25">
                      Payment confirmed on {formatDateTime(booking.paidAt)}. Show this booking at
                      check-in.
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2">
                    <Button variant="outline" size="sm" className="rounded-lg" onClick={() => setDetailId(booking.id)}>
                      <EyeIcon data-icon="inline-start" />
                      Details
                    </Button>
                    {isPending && (
                      <>
                        <Button variant="outline" size="sm" className="rounded-lg" onClick={() => openEdit(booking)}>
                          <PencilIcon data-icon="inline-start" />
                          Edit application
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => setCancelId(booking.id)}
                        >
                          <XCircleIcon data-icon="inline-start" />
                          Cancel
                        </Button>
                      </>
                    )}
                    {isApproved && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => setCancelId(booking.id)}
                      >
                        <XCircleIcon data-icon="inline-start" />
                        Cancel application
                      </Button>
                    )}
                    {canDelete && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
                        onClick={() => setDeleteId(booking.id)}
                      >
                        <Trash2Icon data-icon="inline-start" />
                        Delete from history
                      </Button>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}

      {/* Edit pending application */}
      <Dialog open={editId !== null} onOpenChange={(open) => !open && setEditId(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit application</DialogTitle>
            <DialogDescription>
              You can change these details while the manager has not answered yet.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={saveEdit} className="flex flex-col gap-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="edit-start-date">Move-in date</FieldLabel>
                <Input
                  id="edit-start-date"
                  type="date"
                  min={todayInput}
                  value={editStartDate}
                  onChange={(event) => setEditStartDate(event.target.value)}
                  className="h-10 rounded-xl"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="edit-months">Stay length</FieldLabel>
                <Select
                  items={monthItems}
                  value={String(editMonths)}
                  onValueChange={(value) => setEditMonths(Number(value ?? 6))}
                >
                  <SelectTrigger id="edit-months" className="h-10 w-full rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {monthItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="edit-note">Note for the manager</FieldLabel>
                <Textarea
                  id="edit-note"
                  rows={3}
                  maxLength={240}
                  value={editNote}
                  onChange={(event) => setEditNote(event.target.value)}
                  className="rounded-xl"
                />
              </Field>
            </FieldGroup>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditId(null)}>
                Discard
              </Button>
              <Button type="submit">Save changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Cancel confirmation */}
      <AlertDialog open={cancelId !== null} onOpenChange={(open) => !open && setCancelId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
            <AlertDialogDescription>
              The seat is released immediately and any open checkout session is expired. You can
              apply again later if the seat is still free.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep booking</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (cancelId) actions.cancelBooking(cancelId, 'Cancelled by student.')
                setCancelId(null)
              }}
            >
              Cancel booking
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete from history */}
      <AlertDialog open={deleteId !== null} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this booking from history?</AlertDialogTitle>
            <AlertDialogDescription>
              Only rejected or cancelled bookings without payment records can be removed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep it</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteId) actions.deleteBooking(deleteId)
                setDeleteId(null)
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <PayDialog
        bookingId={payId}
        open={payId !== null}
        onOpenChange={(open) => !open && setPayId(null)}
      />
      <BookingDetailDialog
        bookingId={detailId}
        open={detailId !== null}
        onOpenChange={(open) => !open && setDetailId(null)}
      />
    </>
  )
}
