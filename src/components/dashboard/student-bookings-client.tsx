'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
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
import { toast } from 'sonner'

import { BookingDetailDialog } from '@/components/dashboard/booking-detail-dialog'
import { PageHeader } from '@/components/dashboard/page-header'
import { PayDialog } from '@/components/dashboard/pay-dialog'
import {
  DashboardPagination,
  DashboardTableToolbar,
} from '@/components/dashboard/table-controls'
import { ButtonLink } from '@/components/shared/button-link'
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
import { Textarea } from '@/components/ui/textarea'
import { useMounted } from '@/hooks/use-mounted'
import { formatCountdown, formatDate, formatDateTime, formatTaka, safeImageUrl, toDateInput } from '@/lib/format'
import type { Booking, PaginationMeta } from '@/lib/types'
import { cancelBooking, deleteBooking, updatePendingBooking } from '@/service/bookingService'

const monthItems = Array.from({ length: 12 }, (_, i) => ({
  value: String(i + 1),
  label: `${i + 1} month${i === 0 ? '' : 's'}`,
}))

const bookingFilters = [
  {
    paramKey: 'status',
    label: 'Filter by status',
    options: [
      { value: 'all', label: 'All statuses' },
      { value: 'PENDING', label: 'Pending' },
      { value: 'APPROVED', label: 'Approved' },
      { value: 'PAID', label: 'Paid' },
      { value: 'COMPLETED', label: 'Completed' },
      { value: 'REJECTED', label: 'Rejected' },
      { value: 'CANCELLED', label: 'Cancelled' },
    ],
  },
]

export function StudentBookingsClient({
  bookings,
  meta,
}: {
  bookings: Booking[]
  meta: PaginationMeta
}) {
  const router = useRouter()
  const mounted = useMounted()
  const [payBooking, setPayBooking] = React.useState<Booking | null>(null)
  const [detailBooking, setDetailBooking] = React.useState<Booking | null>(null)
  const [editTarget, setEditTarget] = React.useState<Booking | null>(null)
  const [cancelId, setCancelId] = React.useState<string | null>(null)
  const [deleteId, setDeleteId] = React.useState<string | null>(null)

  const [editStartDate, setEditStartDate] = React.useState('')
  const [editMonths, setEditMonths] = React.useState(6)
  const [editNote, setEditNote] = React.useState('')

  const todayInput = toDateInput(new Date())

  const openEdit = (b: Booking) => {
    setEditTarget(b)
    setEditStartDate(toDateInput(b.startDate))
    setEditMonths(b.months)
    setEditNote(b.note ?? '')
  }

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!editTarget) return
    const res = await updatePendingBooking(editTarget.id, {
      startDate: editStartDate,
      months: editMonths,
      note: editNote,
    })
    if (res.success) {
      toast.success('Application updated!')
      setEditTarget(null)
      router.refresh()
    } else {
      toast.error(res.message || 'Could not update application.')
    }
  }

  const confirmCancel = async () => {
    if (!cancelId) return
    const res = await cancelBooking(cancelId, 'Cancelled by student.')
    setCancelId(null)
    if (res.success) {
      toast.success('Booking cancelled.')
      router.refresh()
    } else {
      toast.error(res.message || 'Could not cancel booking.')
    }
  }

  const confirmDelete = async () => {
    if (!deleteId) return
    const res = await deleteBooking(deleteId)
    setDeleteId(null)
    if (res.success) {
      toast.success('Booking removed from history.')
      router.refresh()
    } else {
      toast.error(res.message || 'Could not delete booking.')
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Student dashboard"
        title="My bookings"
        description="Edit while pending, pay securely once approved, and download receipts."
        actions={
          <ButtonLink variant="outline" className="rounded-xl" href="/hostels">
            <SearchIcon data-icon="inline-start" />
            Browse hostels
          </ButtonLink>
        }
      />

      <React.Suspense fallback={null}>
        <DashboardTableToolbar
          searchPlaceholder="Hostel name, city or booking ID…"
          filters={bookingFilters}
          totalCount={meta.total}
          itemLabel={meta.total === 1 ? 'booking' : 'bookings'}
        />
      </React.Suspense>

      {bookings.length === 0 ? (
        <Empty className="border border-dashed border-border bg-card/50 py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon"><CalendarClockIcon /></EmptyMedia>
            <EmptyTitle className="font-display text-lg">No bookings match</EmptyTitle>
            <EmptyDescription>Try clearing filters or apply for an open seat.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent><ButtonLink href="/hostels">Find a hostel</ButtonLink></EmptyContent>
        </Empty>
      ) : (
        <>
          <ul className="flex flex-col gap-4">
            {bookings.map((booking) => {
              const hostel = booking.seat?.room?.hostel
              const img = safeImageUrl(hostel?.imageUrl)
              const hasPayments = (booking.payments?.length ?? 0) > 0
              const canDelete = ['REJECTED', 'CANCELLED'].includes(booking.status) && !hasPayments

              return (
                <li key={booking.id} className="rounded-2xl bg-card ring-1 ring-foreground/10">
                  <div className="flex flex-col gap-4 p-4 sm:p-5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <Link
                          href={hostel ? `/hostels/${hostel.id}` : '/hostels'}
                          className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-muted"
                        >
                          {img && (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={img} alt="" className="size-full object-cover" />
                          )}
                        </Link>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <Link
                              href={hostel ? `/hostels/${hostel.id}` : '/hostels'}
                              className="font-display text-lg leading-tight font-semibold hover:text-primary"
                            >
                              {hostel?.name ?? 'Hostel'}
                            </Link>
                            <StatusBadge status={booking.status} />
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">
                            Room {booking.seat?.room?.roomNumber} · Seat {booking.seat?.label} ·{' '}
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
                        <dd className="mt-0.5 font-medium">{booking.months} mo</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">Monthly rent</dt>
                        <dd className="mt-0.5 font-medium">{formatTaka(booking.monthlyRent)}</dd>
                      </div>
                      <div>
                        <dt className="text-xs text-muted-foreground">Applied</dt>
                        <dd className="mt-0.5 font-medium">{formatDateTime(booking.createdAt)}</dd>
                      </div>
                    </dl>

                    {booking.status === 'APPROVED' && booking.paymentDueAt && (
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-info/10 p-3 ring-1 ring-info/25">
                        <p className="flex items-center gap-2 text-sm font-medium">
                          <ClockIcon className="size-4 text-info" />
                          Approved — {mounted ? formatCountdown(booking.paymentDueAt) : 'payment window open'}
                        </p>
                        <Button size="sm" className="rounded-lg" onClick={() => setPayBooking(booking)}>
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

                    <div className="flex flex-wrap items-center gap-2">
                      <Button variant="outline" size="sm" className="rounded-lg" onClick={() => setDetailBooking(booking)}>
                        <EyeIcon data-icon="inline-start" /> Details
                      </Button>
                      {booking.status === 'PENDING' && (
                        <>
                          <Button variant="outline" size="sm" className="rounded-lg" onClick={() => openEdit(booking)}>
                            <PencilIcon data-icon="inline-start" /> Edit
                          </Button>
                          <Button variant="ghost" size="sm" className="rounded-lg text-destructive" onClick={() => setCancelId(booking.id)}>
                            <XCircleIcon data-icon="inline-start" /> Cancel
                          </Button>
                        </>
                      )}
                      {booking.status === 'APPROVED' && (
                        <Button variant="ghost" size="sm" className="rounded-lg text-destructive" onClick={() => setCancelId(booking.id)}>
                          <XCircleIcon data-icon="inline-start" /> Cancel application
                        </Button>
                      )}
                      {canDelete && (
                        <Button variant="ghost" size="sm" className="rounded-lg text-destructive" onClick={() => setDeleteId(booking.id)}>
                          <Trash2Icon data-icon="inline-start" /> Delete
                        </Button>
                      )}
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>

          <div className="mt-5 rounded-2xl bg-card ring-1 ring-foreground/10">
            <React.Suspense fallback={null}>
              <DashboardPagination meta={meta} />
            </React.Suspense>
          </div>
        </>
      )}

      <Dialog open={!!editTarget} onOpenChange={(o) => !o && setEditTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit application</DialogTitle>
            <DialogDescription>Change dates or note while waiting for review.</DialogDescription>
          </DialogHeader>
          <form onSubmit={saveEdit} className="flex flex-col gap-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="edit-start">Move-in date</FieldLabel>
                <Input id="edit-start" type="date" min={todayInput} value={editStartDate} onChange={(e) => setEditStartDate(e.target.value)} className="h-10 rounded-xl" />
              </Field>
              <Field>
                <FieldLabel htmlFor="edit-months">Stay length</FieldLabel>
                <Select items={monthItems} value={String(editMonths)} onValueChange={(v) => setEditMonths(Number(v ?? 6))}>
                  <SelectTrigger id="edit-months" className="h-10 w-full rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectGroup>{monthItems.map((m) => <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>)}</SelectGroup></SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="edit-note">Note</FieldLabel>
                <Textarea id="edit-note" rows={3} maxLength={300} value={editNote} onChange={(e) => setEditNote(e.target.value)} className="rounded-xl" />
              </Field>
            </FieldGroup>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditTarget(null)}>Discard</Button>
              <Button type="submit">Save changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!cancelId} onOpenChange={(o) => !o && setCancelId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this booking?</AlertDialogTitle>
            <AlertDialogDescription>Any open Stripe checkout session will be expired immediately.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep booking</AlertDialogCancel>
            <AlertDialogAction onClick={confirmCancel}>Cancel booking</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete from history?</AlertDialogTitle>
            <AlertDialogDescription>Only rejected or cancelled bookings with no payments can be deleted.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <PayDialog booking={payBooking} open={!!payBooking} onOpenChange={(o) => !o && setPayBooking(null)} />
      <BookingDetailDialog booking={detailBooking} open={!!detailBooking} onOpenChange={(o) => !o && setDetailBooking(null)} />
    </>
  )
}
