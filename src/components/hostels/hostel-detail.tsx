'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  CalendarDaysIcon,
  CheckCircle2Icon,
  MapPinIcon,
  PhoneIcon,
  ShieldCheckIcon,
} from 'lucide-react'

import { ReviewsSection } from '@/components/hostels/reviews-section'
import { useAppStore } from '@/components/providers/app-store'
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
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Separator } from '@/components/ui/separator'
import { Textarea } from '@/components/ui/textarea'
import {
  formatDate,
  formatTaka,
  genderLabel,
  toDateInput,
} from '@/lib/format'
import {
  getActiveBookingForStudent,
  getHostelRooms,
  getRoomSeats,
  getSeatAvailability,
  getSeatContext,
  hostelMinRent,
  hostelOccupancy,
  hostelRating,
} from '@/lib/selectors'
import type { Hostel, Room, Seat, User } from '@/lib/types'
import { cn } from '@/lib/utils'
import { ButtonLink } from '@/components/shared/button-link'

const DAY = 24 * 60 * 60 * 1000

const monthItems = Array.from({ length: 12 }, (_, index) => ({
  value: String(index + 1),
  label: `${index + 1} month${index === 0 ? '' : 's'}`,
}))

function ManagerCard({ manager }: { manager: User | undefined }) {
  if (!manager) return null
  return (
    <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
      <p className="text-[0.7rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
        Managed by
      </p>
      <div className="mt-3 flex items-center gap-3">
        <UserAvatar name={manager.name} role={manager.role} className="size-10" />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{manager.name}</p>
          <p className="truncate text-xs text-muted-foreground">Verified hostel manager</p>
        </div>
      </div>
      {manager.phone && (
        <ButtonLink variant="outline"
     size="sm"
     className="mt-3 w-full rounded-xl" href={`tel:${manager.phone.replace(/\s+/g, '')}`}>
          <PhoneIcon data-icon="inline-start" />
          {manager.phone}</ButtonLink>
      )}
    </div>
  )
}

interface BookingPanelProps {
  hostel: Hostel
  room: Room | null
  seat: Seat | null
  months: number
  onMonthsChange: (value: number) => void
  startDate: string
  onStartDateChange: (value: string) => void
  note: string
  onNoteChange: (value: string) => void
  onClearSeat: () => void
  onApply: () => void
  applyDisabled: boolean
  minDate: string
  notice?: React.ReactNode
}

function BookingPanel({
  hostel,
  room,
  seat,
  months,
  onMonthsChange,
  startDate,
  onStartDateChange,
  note,
  onNoteChange,
  onClearSeat,
  onApply,
  applyDisabled,
  minDate,
  notice,
}: BookingPanelProps) {
  const total = room ? room.monthlyRent * months : 0

  return (
    <div className="rounded-2xl bg-card p-5 shadow-lg shadow-foreground/5 ring-1 ring-foreground/10">
      <p className="text-[0.7rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
        Your application
      </p>

      {seat && room ? (
        <div className="mt-3 flex items-start justify-between gap-2">
          <div>
            <p className="font-display text-lg leading-tight font-semibold">
              Room {room.roomNumber} · Seat {seat.label}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {hostel.name} · {room.isAc ? 'AC room' : 'Fan room'} · Floor {room.floor}
            </p>
          </div>
          <Button variant="ghost" size="sm" onClick={onClearSeat} className="-mt-1 shrink-0">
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

      {seat && room && (
        <>
          <FieldGroup className="mt-4 gap-3">
            <Field>
              <FieldLabel htmlFor="apply-start-date">Move-in date</FieldLabel>
              <Input
                id="apply-start-date"
                type="date"
                min={minDate}
                value={startDate}
                onChange={(event) => onStartDateChange(event.target.value)}
                className="h-10 rounded-xl"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="apply-months">Stay length</FieldLabel>
              <Select
                items={monthItems}
                value={String(months)}
                onValueChange={(value) => onMonthsChange(Number(value ?? 6))}
              >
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
                maxLength={240}
                value={note}
                onChange={(event) => onNoteChange(event.target.value)}
                placeholder="Optional — arrival time, room preference…"
                className="rounded-xl"
              />
            </Field>
          </FieldGroup>

          <Separator className="my-4" />

          <dl className="flex flex-col gap-2 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-muted-foreground">Monthly rent</dt>
              <dd className="font-medium">{formatTaka(room.monthlyRent)}</dd>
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

          <p className="mt-3 flex items-start gap-2 text-xs/relaxed text-muted-foreground">
            <ShieldCheckIcon className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
            Nothing is charged today. If the manager approves, you get 48 hours to pay securely by
            Stripe and lock this seat.
          </p>
        </>
      )}

      {notice}

      <Button
        className="mt-4 h-11 w-full rounded-xl text-sm"
        disabled={!seat || applyDisabled}
        onClick={onApply}
      >
        {seat ? `Apply for seat ${seat.label}` : 'Select a seat first'}
      </Button>
    </div>
  )
}

export function HostelDetail({ hostelId }: { hostelId: string }) {
  const router = useRouter()
  const { state, currentUser, actions } = useAppStore()

  const [selectedSeatId, setSelectedSeatId] = React.useState<string | null>(null)
  const [startDate, setStartDate] = React.useState(() =>
    toDateInput(new Date(Date.now() + 2 * DAY)),
  )
  const [months, setMonths] = React.useState(6)
  const [note, setNote] = React.useState('')
  const [confirmOpen, setConfirmOpen] = React.useState(false)

  const hostel = state.hostels.find((item) => item.id === hostelId && !item.deletedAt)
  const isOwnerViewer =
    !!hostel &&
    !!currentUser &&
    (currentUser.role === 'ADMIN' || currentUser.id === hostel.managerId)

  if (!hostel || (!hostel.isPublished && !isOwnerViewer)) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-20 sm:px-6">
        <Empty className="border border-dashed border-border bg-card/50 py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <MapPinIcon />
            </EmptyMedia>
            <EmptyTitle className="font-display text-xl">This hostel is not available</EmptyTitle>
            <EmptyDescription>
              It may have been unpublished or removed by its manager. Explore other verified
              hostels in your city instead.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <ButtonLink href="/hostels">Browse hostels</ButtonLink>
          </EmptyContent>
        </Empty>
      </div>
    )
  }

  const rooms = getHostelRooms(state, hostel.id)
  const rating = hostelRating(state, hostel.id)
  const occupancy = hostelOccupancy(state, hostel.id)
  const minRent = hostelMinRent(state, hostel.id)
  const manager = state.users.find((user) => user.id === hostel.managerId)

  const selectedContext = selectedSeatId ? getSeatContext(state, selectedSeatId) : null
  const selectedSeat =
    selectedContext?.seat && selectedContext.room?.hostelId === hostel.id ? selectedContext.seat : null
  const selectedRoom = selectedSeat ? selectedContext?.room ?? null : null

  const activeBooking = currentUser
    ? getActiveBookingForStudent(state, currentUser.id)
    : undefined
  const isStudent = currentUser?.role === 'STUDENT'
  const genderMismatch =
    isStudent && !!currentUser?.gender && currentUser.gender !== hostel.genderType
  const applyDisabled =
    !!activeBooking || genderMismatch || (isStudent && currentUser?.status === 'BLOCKED')

  const todayInput = toDateInput(new Date())
  const total = selectedRoom ? selectedRoom.monthlyRent * months : 0

  let notice: React.ReactNode = null
  if (isStudent && activeBooking) {
    const activeHostel = getSeatContext(state, activeBooking.seatId).hostel
    notice = (
      <Alert className="mt-4 rounded-xl border-border bg-muted/60">
        <CalendarDaysIcon />
        <AlertTitle className="text-sm">You already have an active booking</AlertTitle>
        <AlertDescription className="text-xs">
          Seat {getSeatContext(state, activeBooking.seatId).seat?.label} at {activeHostel?.name} is
          currently {activeBooking.status.toLowerCase()}. One active booking per student keeps
          seats fair.{' '}
          <Link href="/dashboard/student/bookings" className="font-medium text-foreground underline underline-offset-2">
            Manage bookings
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
          Your profile gender is set to {currentUser?.gender?.toLowerCase()}. Update it in your
          profile if it is wrong.
        </AlertDescription>
      </Alert>
    )
  } else if (currentUser && !isStudent) {
    notice = (
      <Alert className="mt-4 rounded-xl border-border bg-muted/60">
        <ShieldCheckIcon />
        <AlertTitle className="text-sm">Only students can apply</AlertTitle>
        <AlertDescription className="text-xs">
          You are signed in as a {currentUser.role.toLowerCase()}. Switch to a student account to
          submit an application.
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

  const confirmApply = () => {
    if (!selectedSeat) return
    const result = actions.applyForBooking({
      seatId: selectedSeat.id,
      startDate,
      months,
      note,
    })
    setConfirmOpen(false)
    if (result.ok) {
      router.push('/dashboard/student/bookings')
    }
  }

  const panelProps: BookingPanelProps = {
    hostel,
    room: selectedRoom,
    seat: selectedSeat,
    months,
    onMonthsChange: setMonths,
    startDate,
    onStartDateChange: setStartDate,
    note,
    onNoteChange: setNote,
    onClearSeat: () => setSelectedSeatId(null),
    onApply: handleApply,
    applyDisabled,
    minDate: todayInput,
    notice,
  }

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
            <Link
              href={`/hostels?city=${encodeURIComponent(hostel.city)}`}
              className="transition-colors hover:text-foreground"
            >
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
          {hostel.imageUrl ? (
            <Image
              src={hostel.imageUrl}
              alt={`${hostel.name} in ${hostel.area}, ${hostel.city}`}
              fill
              priority
              sizes="(min-width: 1024px) 1080px, 100vw"
              className="object-cover"
            />
          ) : (
            <div className="grid-paper size-full" />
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
              <Image
                src="/images/rooms/dorm-room.jpg"
                alt="A tidy shared room with study desks and natural light"
                fill
                sizes="200px"
                className="object-cover"
              />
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
            {rating.count > 0 ? (
              <span className="flex items-center gap-2 text-sm">
                <RatingStars value={rating.average} size="md" />
                <span className="font-semibold">{rating.average.toFixed(1)}</span>
                <span className="text-muted-foreground">
                  ({rating.count} review{rating.count === 1 ? '' : 's'})
                </span>
              </span>
            ) : (
              <ToneBadge tone="info">New listing · no reviews yet</ToneBadge>
            )}
            <span className="text-sm text-muted-foreground">
              {occupancy.available > 0
                ? `${occupancy.available} of ${occupancy.totalSeats} seats free now`
                : 'Currently full — check back soon'}
            </span>
          </div>
        </div>
      </header>

      {!hostel.isPublished && isOwnerViewer && (
        <Alert className="mt-6 rounded-xl border-warning/40 bg-warning/10">
          <ShieldCheckIcon />
          <AlertTitle>This hostel is still a draft</AlertTitle>
          <AlertDescription>
            Only you and admins can see this page. Publish it from your manager dashboard to start
            receiving applications.
          </AlertDescription>
        </Alert>
      )}

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_21rem] lg:gap-10">
        <div className="flex min-w-0 flex-col gap-10">
          <section aria-labelledby="about-title" className="flex flex-col gap-5">
            <div>
              <h2 id="about-title" className="font-display text-2xl font-semibold tracking-tight">
                About this hostel
              </h2>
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
                  {minRent ? formatTaka(minRent) : '—'}
                  <span className="font-sans text-xs font-normal text-muted-foreground"> /month</span>
                </p>
              </div>
              <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
                <p className="text-xs text-muted-foreground">Rooms</p>
                <p className="mt-1 font-display text-xl font-semibold">
                  {rooms.length}
                  <span className="font-sans text-xs font-normal text-muted-foreground">
                    {' '}
                    · {occupancy.totalSeats} seats
                  </span>
                </p>
              </div>
              <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
                <p className="text-xs text-muted-foreground">Listed since</p>
                <p className="mt-1 font-display text-xl font-semibold">{formatDate(hostel.createdAt)}</p>
              </div>
            </div>
          </section>

          {/* Mobile booking panel */}
          <div className="lg:hidden">
            <BookingPanel {...panelProps} />
            <div className="mt-4">
              <ManagerCard manager={manager} />
            </div>
          </div>

          <section id="rooms" aria-labelledby="rooms-title" className="scroll-mt-20">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="rooms-title" className="font-display text-2xl font-semibold tracking-tight">
                  Rooms &amp; seats
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Tap a free seat to add it to your application.
                </p>
              </div>
              <ul className="flex items-center gap-4 text-xs text-muted-foreground" aria-label="Seat legend">
                {(['AVAILABLE', 'HELD', 'OCCUPIED'] as const).map((status) => (
                  <li key={status} className="flex items-center gap-1.5">
                    <span
                      className={cn('size-3 rounded-md border', seatAvailabilityStyles[status])}
                      aria-hidden
                    />
                    {seatAvailabilityLabel[status]}
                  </li>
                ))}
              </ul>
            </div>

            {rooms.length === 0 ? (
              <p className="mt-4 rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                The manager has not added any rooms yet. Check back soon.
              </p>
            ) : (
              <div className="mt-4 flex flex-col gap-4">
                {rooms.map((room) => {
                  const seats = getRoomSeats(state, room.id)
                  const statuses = seats.map((seat) => getSeatAvailability(state, seat))
                  const free = statuses.filter((status) => status === 'AVAILABLE').length
                  return (
                    <article
                      key={room.id}
                      className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-lg font-semibold">
                              Room {room.roomNumber}
                            </h3>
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
                            <span className="font-sans text-xs font-normal text-muted-foreground">
                              /month
                            </span>
                          </p>
                          <p
                            className={cn(
                              'mt-1 text-xs',
                              free > 0 ? 'font-medium text-success' : 'text-muted-foreground',
                            )}
                          >
                            {free > 0 ? `${free} of ${seats.length} seats free` : 'Full'}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-8">
                        {seats.map((seat) => {
                          const status = getSeatAvailability(state, seat)
                          return (
                            <SeatTile
                              key={seat.id}
                              label={seat.label}
                              availability={status}
                              selected={selectedSeatId === seat.id}
                              onClick={() =>
                                setSelectedSeatId((current) => (current === seat.id ? null : seat.id))
                              }
                              aria-label={`Seat ${seat.label} in room ${room.roomNumber} — ${seatAvailabilityLabel[status]}`}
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

          <ReviewsSection hostelId={hostel.id} />
        </div>

        <aside className="hidden lg:sticky lg:top-20 lg:block lg:self-start">
          <div className="flex flex-col gap-4">
            <BookingPanel {...panelProps} />
            <ManagerCard manager={manager} />
          </div>
        </aside>
      </div>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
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
                <dd className="text-right font-medium">
                  {formatDate(new Date(`${startDate}T00:00:00`))}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Duration</dt>
                <dd className="text-right font-medium">
                  {months} month{months === 1 ? '' : 's'}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-muted-foreground">Monthly rent</dt>
                <dd className="text-right font-medium">{formatTaka(selectedRoom.monthlyRent)}</dd>
              </div>
              <Separator />
              <div className="flex items-baseline justify-between gap-4">
                <dt className="font-medium">Total due after approval</dt>
                <dd className="font-display text-xl font-semibold">{formatTaka(total)}</dd>
              </div>
            </dl>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Go back
            </Button>
            <Button onClick={confirmApply}>Submit application</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
