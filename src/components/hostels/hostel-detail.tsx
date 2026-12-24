'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  CalendarDaysIcon,
  CheckCircle2Icon,
  MapPinIcon,
  PhoneIcon,
  ShieldCheckIcon,
} from 'lucide-react'
import { toast } from 'sonner'

import { ReviewsSection } from '@/components/hostels/reviews-section'
import { ButtonLink } from '@/components/shared/button-link'
import { RatingStars } from '@/components/shared/rating-stars'
import { SeatTile, seatAvailabilityLabel, seatAvailabilityStyles } from '@/components/shared/seat-tile'
import { ToneBadge } from '@/components/shared/status-badge'
import { UserAvatar } from '@/components/shared/user-avatar'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { computeStayEndDate } from '@/lib/booking-helpers'
import { formatDate, formatTaka, genderLabel, safeImageUrl, toDateInput } from '@/lib/format'
import type { Booking, Hostel, ReviewListPayload, Room, Seat } from '@/lib/types'
import { cn } from '@/lib/utils'
import { createBooking } from '@/service/bookingService'
import { useAuthStore } from '@/store/useAuthStore'

const DAY = 24 * 60 * 60 * 1000
const monthItems = Array.from({ length: 12 }, (_, index) => ({
  value: String(index + 1),
  label: `${index + 1} month${index === 0 ? '' : 's'}`,
}))

function ManagerCard({ manager }: { manager?: Hostel['manager'] }) {
  if (!manager) return null
  return (
    <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
      <p className="text-[0.7rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
        Managed by
      </p>
      <div className="mt-3 flex items-center gap-3">
        <UserAvatar name={manager.fullName} role={manager.role} src={manager.profilePhoto} className="size-10" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{manager.fullName}</p>
          <p className="truncate text-xs text-muted-foreground">Verified hostel manager</p>
        </div>
      </div>
      {manager.phoneNumber && (
        <ButtonLink
          variant="outline"
          size="sm"
          className="mt-3 w-full rounded-xl"
          href={`tel:${manager.phoneNumber.replace(/\s+/g, '')}`}
        >
          <PhoneIcon data-icon="inline-start" />
          {manager.phoneNumber}
        </ButtonLink>
      )}
    </div>
  )
}

export function HostelDetail({
  hostel,
  rooms,
  reviews,
  activeBooking,
  canReview,
}: {
  hostel: Hostel
  rooms: Room[]
  reviews: ReviewListPayload
  activeBooking: Booking | null
  canReview: boolean
}) {
  const router = useRouter()
  const currentUser = useAuthStore((s) => s.user)

  const [selectedSeatId, setSelectedSeatId] = React.useState<string | null>(null)
  const [startDate, setStartDate] = React.useState(() => toDateInput(new Date(Date.now() + 2 * DAY)))
  const [months, setMonths] = React.useState(6)
  const [note, setNote] = React.useState('')
  const [confirmOpen, setConfirmOpen] = React.useState(false)
  const [submitting, setSubmitting] = React.useState(false)

  let selectedRoom: Room | null = null
  let selectedSeat: Seat | null = null
  if (selectedSeatId) {
    for (const r of rooms) {
      const found = r.seats?.find((s) => s.id === selectedSeatId)
      if (found) {
        selectedRoom = r
        selectedSeat = found
        break
      }
    }
  }

  const isOwnerViewer =
    !!currentUser && (currentUser.role === 'ADMIN' || currentUser.id === hostel.managerId)
  const isStudent = currentUser?.role === 'STUDENT'
  const genderMissing = isStudent && !currentUser?.gender
  const genderMismatch = isStudent && !!currentUser?.gender && currentUser.gender !== hostel.genderType
  const applyDisabled = !!activeBooking || genderMissing || genderMismatch || currentUser?.status === 'BLOCKED'

  const todayInput = toDateInput(new Date())
  const total = selectedRoom ? selectedRoom.monthlyRent * months : 0
  const coverImg = safeImageUrl(hostel.imageUrl)

  let notice: React.ReactNode = null
  if (isStudent && activeBooking) {
    const roomNum = activeBooking.seat?.room?.roomNumber
    const seatLbl = activeBooking.seat?.label
    const seatDesc =
      roomNum && seatLbl ? `Room ${roomNum} · Seat ${seatLbl}` : 'A seat'
    if (activeBooking.status === 'PAID') {
      const endDate = computeStayEndDate(activeBooking.startDate, activeBooking.months)
      notice = (
        <Alert className="mt-4 rounded-xl border-warning/40 bg-warning/10">
          <CalendarDaysIcon />
          <AlertTitle className="text-sm">
            Active paid seat in this hostel
          </AlertTitle>
          <AlertDescription className="text-xs">
            {seatDesc} is valid until {formatDate(endDate.toISOString())}. You cannot book
            another seat in {hostel.name} before it expires — you can still book seats at
            other hostels.{' '}
            <Link href="/dashboard/student/bookings" className="font-medium text-foreground underline underline-offset-2">
              Manage bookings
            </Link>
          </AlertDescription>
        </Alert>
      )
    } else {
      notice = (
        <Alert className="mt-4 rounded-xl border-border bg-muted/60">
          <CalendarDaysIcon />
          <AlertTitle className="text-sm">
            You already have a {activeBooking.status === 'APPROVED' ? 'approved' : 'pending'} booking in this hostel
          </AlertTitle>
          <AlertDescription className="text-xs">
            {seatDesc} is{' '}
            {activeBooking.status === 'APPROVED' ? 'awaiting payment' : 'pending manager review'}.
            You can still apply at other hostels.{' '}
            <Link href="/dashboard/student/bookings" className="font-medium text-foreground underline underline-offset-2">
              Manage bookings
            </Link>
          </AlertDescription>
        </Alert>
      )
    }
  } else if (genderMissing) {
    notice = (
      <Alert className="mt-4 rounded-xl border-warning/40 bg-warning/10">
        <ShieldCheckIcon />
        <AlertTitle className="text-sm">Set your gender to apply</AlertTitle>
        <AlertDescription className="text-xs">
          Hostels are single-gender.{' '}
          <Link href="/dashboard/student/profile" className="font-medium underline">
            Update your profile
          </Link>
        </AlertDescription>
      </Alert>
    )
  } else if (genderMismatch) {
    notice = (
      <Alert className="mt-4 rounded-xl border-border bg-muted/60">
        <ShieldCheckIcon />
        <AlertTitle className="text-sm">
          This hostel is for {genderLabel[hostel.genderType].toLowerCase()} students
        </AlertTitle>
        <AlertDescription className="text-xs">
          Your profile gender is set to {currentUser?.gender?.toLowerCase()}.
        </AlertDescription>
      </Alert>
    )
  } else if (currentUser && !isStudent) {
    notice = (
      <Alert className="mt-4 rounded-xl border-border bg-muted/60">
        <ShieldCheckIcon />
        <AlertTitle className="text-sm">Only students can apply</AlertTitle>
        <AlertDescription className="text-xs">
          Signed in as {currentUser.role.toLowerCase()}.
        </AlertDescription>
      </Alert>
    )
  } else if (!currentUser) {
    notice = (
      <p className="mt-4 text-xs text-muted-foreground">
        You&apos;ll be asked to sign in as a student before submitting.
      </p>
    )
  }

  const handleApply = () => {
    if (!currentUser) {
      toast.info('Sign in as a student to apply for this seat.')
      router.push(`/login?redirect=/hostels/${hostel.id}`)
      return
    }
    if (!isStudent) {
      toast.error('Only students can apply for a seat.')
      return
    }
    if (!selectedSeat || !selectedRoom) return
    setConfirmOpen(true)
  }

  const confirmApply = async () => {
    if (!selectedSeat) return
    setSubmitting(true)
    const res = await createBooking({
      seatId: selectedSeat.id,
      startDate,
      months,
      note: note.trim() || undefined,
    })
    setSubmitting(false)
    setConfirmOpen(false)
    if (res.success) {
      toast.success('Application submitted!', {
        description: `${hostel.name} · Room ${selectedRoom?.roomNumber} · Seat ${selectedSeat.label}`,
      })
      router.push('/dashboard/student/bookings')
    } else {
      toast.error(res.message || 'Could not submit application.')
      router.refresh()
    }
  }

  const bookingPanel = (
    <div className="rounded-2xl bg-card p-5 shadow-lg shadow-foreground/5 ring-1 ring-foreground/10">
      <p className="text-[0.7rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
        Your application
      </p>
      {selectedSeat && selectedRoom ? (
        <div className="mt-3 flex items-start justify-between gap-2">
          <div>
            <p className="font-display text-lg leading-tight font-semibold">
              Room {selectedRoom.roomNumber} · Seat {selectedSeat.label}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {hostel.name} · {selectedRoom.isAc ? 'AC room' : 'Fan room'} · Floor {selectedRoom.floor}
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={() => setSelectedSeatId(null)} className="-mt-1 shrink-0">
            Change
          </Button>
        </div>
      ) : (
        <div className="mt-3 rounded-xl border border-dashed border-border p-4">
          <p className="text-sm font-medium">Pick a seat to begin</p>
          <p className="mt-1 text-xs/relaxed text-muted-foreground">
            Choose a free seat in the room list below. You will see the full price before you submit.
          </p>
        </div>
      )}

      {selectedSeat && selectedRoom && (
        <>
          <FieldGroup className="mt-4 gap-3">
            <Field>
              <FieldLabel htmlFor="apply-start-date">Move-in date</FieldLabel>
              <Input
                id="apply-start-date"
                type="date"
                min={todayInput}
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-10 rounded-xl"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="apply-months">Stay length</FieldLabel>
              <Select items={monthItems} value={String(months)} onValueChange={(v) => setMonths(Number(v ?? 6))}>
                <SelectTrigger id="apply-months" className="h-10 w-full rounded-xl">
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
              <FieldLabel htmlFor="apply-note">Note for the manager</FieldLabel>
              <Textarea
                id="apply-note"
                rows={2}
                maxLength={300}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Optional — arrival time, room preference…"
                className="rounded-xl"
              />
            </Field>
          </FieldGroup>

          <Separator className="my-4" />
          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">Monthly rent</dt>
              <dd className="font-medium">{formatTaka(selectedRoom.monthlyRent)}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">Duration</dt>
              <dd className="font-medium">
                {months} month{months === 1 ? '' : 's'}
              </dd>
            </div>
            <div className="mt-1 flex items-end justify-between border-t border-dashed border-border pt-3">
              <dt className="font-medium">Total to pay after approval</dt>
              <dd className="font-display text-2xl leading-none font-semibold">{formatTaka(total)}</dd>
            </div>
          </dl>
        </>
      )}

      {notice}

      <Button
        className="mt-4 h-11 w-full rounded-xl text-sm"
        disabled={!selectedSeat || applyDisabled}
        onClick={handleApply}
      >
        {selectedSeat ? `Apply for seat ${selectedSeat.label}` : 'Select a seat first'}
      </Button>
    </div>
  )

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <Link href="/hostels" className="transition-colors hover:text-foreground">
              Hostels
            </Link>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <Link href={`/hostels?city=${encodeURIComponent(hostel.city)}`} className="transition-colors hover:text-foreground">
              {hostel.city}
            </Link>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>{hostel.name}</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      <header className="mt-4 flex flex-col gap-5">
        <div className="relative aspect-[16/10] overflow-hidden rounded-[1.75rem] bg-muted ring-1 ring-foreground/10 sm:aspect-[21/9]">
          {coverImg ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={coverImg} alt={hostel.name} className="size-full object-cover" />
          ) : (
            <div className="grid-paper flex size-full items-center justify-center text-sm text-muted-foreground">
              No cover photo uploaded yet
            </div>
          )}
          <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
            <span
              className={cn(
                'inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold shadow-sm backdrop-blur',
                hostel.genderType === 'MALE'
                  ? 'bg-primary/90 text-primary-foreground'
                  : 'bg-saffron/95 text-saffron-foreground',
              )}
            >
              {genderLabel[hostel.genderType]} hostel
            </span>
            {!hostel.isPublished && <ToneBadge tone="saffron">Draft preview</ToneBadge>}
          </div>
          <div className="absolute right-4 bottom-4 hidden w-40 overflow-hidden rounded-2xl shadow-xl ring-4 ring-background sm:block lg:w-48">
            <div className="relative aspect-[4/3]">
              <Image src="/images/rooms/dorm-room.jpg" alt="Shared room" fill sizes="200px" className="object-cover" />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="font-display text-3xl leading-tight font-semibold tracking-tight text-balance sm:text-[2.5rem]">
              {hostel.name}
            </h1>
            <p className="mt-2 flex items-start gap-1.5 text-sm text-muted-foreground">
              <MapPinIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
              {hostel.address}, {hostel.area}, {hostel.city}
            </p>
          </div>
          <div className="flex shrink-0 flex-col items-start gap-1.5 sm:items-end">
            {(hostel.reviewCount ?? 0) > 0 ? (
              <span className="flex items-center gap-2 text-sm">
                <RatingStars value={hostel.avgRating ?? 0} size="md" />
                <span className="font-semibold">{(hostel.avgRating ?? 0).toFixed(1)}</span>
                <span className="text-muted-foreground">
                  ({hostel.reviewCount} review{hostel.reviewCount === 1 ? '' : 's'})
                </span>
              </span>
            ) : (
              <ToneBadge tone="info">New listing · no reviews yet</ToneBadge>
            )}
            <span className="text-sm text-muted-foreground">
              {(hostel.availableSeats ?? 0) > 0
                ? `${hostel.availableSeats} of ${hostel.totalSeats} seats free now`
                : 'Currently full — check back soon'}
            </span>
          </div>
        </div>
      </header>

      {!hostel.isPublished && isOwnerViewer && (
        <Alert className="mt-6 rounded-xl border-warning/40 bg-warning/10">
          <ShieldCheckIcon />
          <AlertTitle>This hostel is still a draft</AlertTitle>
          <AlertDescription>Only you and admins can see this page.</AlertDescription>
        </Alert>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-10">
        <div className="flex min-w-0 flex-col gap-10">
          <section className="flex flex-col gap-5">
            <div>
              <h2 className="font-display text-2xl font-semibold tracking-tight">About this hostel</h2>
              <p className="mt-3 max-w-2xl text-[0.95rem]/relaxed text-muted-foreground">
                {hostel.description}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-semibold">What&apos;s included</h3>
              <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2.5 sm:grid-cols-3">
                {hostel.amenities.map((amenity) => (
                  <li key={amenity} className="flex items-center gap-2 text-sm">
                    <CheckCircle2Icon className="size-4 shrink-0 text-primary" aria-hidden />
                    {amenity}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
                <p className="text-xs text-muted-foreground">Rent from</p>
                <p className="mt-1 font-display text-xl font-semibold">
                  {hostel.minRent ? formatTaka(hostel.minRent) : '—'}
                  <span className="font-sans text-xs font-normal text-muted-foreground"> /month</span>
                </p>
              </div>
              <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
                <p className="text-xs text-muted-foreground">Rooms</p>
                <p className="mt-1 font-display text-xl font-semibold">
                  {rooms.length}
                  <span className="font-sans text-xs font-normal text-muted-foreground">
                    {' '}· {hostel.totalSeats ?? 0} seats
                  </span>
                </p>
              </div>
              <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
                <p className="text-xs text-muted-foreground">Listed since</p>
                <p className="mt-1 font-display text-xl font-semibold">{formatDate(hostel.createdAt)}</p>
              </div>
            </div>
          </section>

          <div className="lg:hidden">
            {bookingPanel}
            <div className="mt-4">
              <ManagerCard manager={hostel.manager} />
            </div>
          </div>

          <section id="rooms" className="scroll-mt-20">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight">Rooms &amp; seats</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Tap a free seat to add it to your application.
                </p>
              </div>
              <ul className="flex items-center gap-4 text-xs text-muted-foreground">
                {(['AVAILABLE', 'HELD', 'OCCUPIED'] as const).map((status) => (
                  <li key={status} className="flex items-center gap-1.5">
                    <span className={cn('size-3 rounded-md border', seatAvailabilityStyles[status])} />
                    {seatAvailabilityLabel[status]}
                  </li>
                ))}
              </ul>
            </div>

            {rooms.length === 0 ? (
              <p className="mt-4 rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                The manager has not added any rooms yet.
              </p>
            ) : (
              <div className="mt-4 flex flex-col gap-4">
                {rooms.map((room) => {
                  const seats = room.seats ?? []
                  const free = seats.filter((s) => (s.availability ?? 'AVAILABLE') === 'AVAILABLE').length
                  return (
                    <article key={room.id} className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-lg font-semibold">Room {room.roomNumber}</h3>
                            {room.isAc && <ToneBadge tone="info">AC</ToneBadge>}
                            <ToneBadge tone="muted">Floor {room.floor}</ToneBadge>
                          </div>
                          <p className="mt-1 text-sm text-muted-foreground">
                            Shared · {seats.length} seat{seats.length === 1 ? '' : 's'} ·{' '}
                            {room.isAc ? 'Air conditioned' : 'Fan cooled'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-display text-xl leading-none font-semibold">
                            {formatTaka(room.monthlyRent)}
                            <span className="font-sans text-xs font-normal text-muted-foreground">/month</span>
                          </p>
                          <p className={cn('mt-1 text-xs', free > 0 ? 'font-medium text-success' : 'text-muted-foreground')}>
                            {free > 0 ? `${free} of ${seats.length} seats free` : 'Full'}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-8">
                        {seats.map((seat) => {
                          const status = seat.availability ?? (seat.isActive ? 'AVAILABLE' : 'INACTIVE')
                          return (
                            <SeatTile
                              key={seat.id}
                              label={seat.label}
                              availability={status}
                              selected={selectedSeatId === seat.id}
                              onClick={() =>
                                setSelectedSeatId((curr) => (curr === seat.id ? null : seat.id))
                              }
                            />
                          )
                        })}
                      </div>
                    </article>
                  )
                })}
              </div>
            )}
          </section>

          <ReviewsSection hostelId={hostel.id} initialData={reviews} canReview={canReview} />
        </div>

        <aside className="hidden lg:sticky lg:top-20 lg:block lg:self-start">
          <div className="flex flex-col gap-4">
            {bookingPanel}
            <ManagerCard manager={hostel.manager} />
          </div>
        </aside>
      </div>

      <Dialog open={confirmOpen} onOpenChange={(open) => !submitting && setConfirmOpen(open)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Confirm your application</DialogTitle>
            <DialogDescription>
              The manager of {hostel.name} reviews your request first. Nothing is charged now.
            </DialogDescription>
          </DialogHeader>
          {selectedRoom && selectedSeat && (
            <dl className="flex flex-col gap-2.5 rounded-xl bg-muted/60 p-4 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Seat</dt>
                <dd className="text-right font-medium">
                  Room {selectedRoom.roomNumber} · Seat {selectedSeat.label}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Move-in date</dt>
                <dd className="text-right font-medium">{formatDate(`${startDate}T00:00:00`)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Duration</dt>
                <dd className="text-right font-medium">
                  {months} month{months === 1 ? '' : 's'}
                </dd>
              </div>
              <Separator />
              <div className="flex items-baseline justify-between gap-4">
                <dt className="font-medium">Total due after approval</dt>
                <dd className="font-display text-xl font-semibold">{formatTaka(total)}</dd>
              </div>
            </dl>
          )}
          <DialogFooter>
            <Button variant="outline" disabled={submitting} onClick={() => setConfirmOpen(false)}>
              Go back
            </Button>
            <Button disabled={submitting} onClick={confirmApply}>
              {submitting ? <Spinner /> : null}
              {submitting ? 'Submitting…' : 'Submit application'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
