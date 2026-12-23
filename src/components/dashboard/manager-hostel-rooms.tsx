'use client'

import * as React from 'react'
import Link from 'next/link'
import {
  BedSingleIcon,
  Building2Icon,
  ExternalLinkIcon,
  PencilIcon,
  PlusIcon,
  PowerIcon,
  Trash2Icon,
} from 'lucide-react'

import { HostelFormDialog } from '@/components/dashboard/hostel-form-dialog'
import { PageHeader } from '@/components/dashboard/page-header'
import { useAppStore } from '@/components/providers/app-store'
import { ToneBadge } from '@/components/shared/status-badge'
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
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { formatTaka, genderLabel } from '@/lib/format'
import {
  bookingDetails,
  getActiveBookingForSeat,
  getHostelRooms,
  getRoomSeats,
  getSeatAvailability,
  hostelOccupancy,
} from '@/lib/selectors'
import type { Room } from '@/lib/types'
import { cn } from '@/lib/utils'
import { ButtonLink } from '@/components/shared/button-link'

const seatCountItems = Array.from({ length: 6 }, (_, index) => ({
  value: String(index + 1),
  label: `${index + 1} seat${index === 0 ? '' : 's'}`,
}))

interface RoomFormState {
  roomNumber: string
  floor: string
  isAc: boolean
  rentTaka: string
  seats: string
}

const emptyRoomForm: RoomFormState = {
  roomNumber: '',
  floor: '1',
  isAc: false,
  rentTaka: '3500',
  seats: '4',
}

function RoomFormDialog({
  open,
  onOpenChange,
  hostelId,
  room,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  hostelId: string
  room: Room | null
}) {
  const { actions } = useAppStore()
  const [form, setForm] = React.useState<RoomFormState>(emptyRoomForm)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    if (!open) return
    setError(null)
    if (room) {
      setForm({
        roomNumber: room.roomNumber,
        floor: String(room.floor),
        isAc: room.isAc,
        rentTaka: String(Math.round(room.monthlyRent / 100)),
        seats: '4',
      })
    } else {
      setForm(emptyRoomForm)
    }
  }, [open, room])

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)
    const floor = Number(form.floor)
    const rentTaka = Number(form.rentTaka)
    if (!form.roomNumber.trim()) {
      setError('Room number is required.')
      return
    }
    if (!Number.isInteger(floor) || floor < 0 || floor > 20) {
      setError('Floor must be a whole number between 0 and 20.')
      return
    }
    if (!Number.isFinite(rentTaka) || rentTaka < 1000) {
      setError('Monthly rent must be at least ৳1,000.')
      return
    }
    const rentPoisha = Math.round(rentTaka) * 100

    if (room) {
      const result = actions.updateRoom(room.id, {
        roomNumber: form.roomNumber,
        floor,
        isAc: form.isAc,
        monthlyRent: rentPoisha,
      })
      if (result.ok) onOpenChange(false)
      return
    }

    const result = actions.addRoom(hostelId, {
      roomNumber: form.roomNumber,
      floor,
      isAc: form.isAc,
      monthlyRent: rentPoisha,
      seats: Number(form.seats),
    })
    if (result.ok) onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{room ? `Edit room ${room.roomNumber}` : 'Add a room'}</DialogTitle>
          <DialogDescription>
            {room
              ? 'Existing bookings keep the rent they were quoted at apply time.'
              : 'Seats are created as A, B, C… and can be renamed or deactivated later.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-4" noValidate>
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="room-number">Room number</FieldLabel>
                <Input
                  id="room-number"
                  value={form.roomNumber}
                  onChange={(event) => setForm({ ...form, roomNumber: event.target.value })}
                  placeholder="e.g. 203"
                  className="h-10 rounded-xl"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="room-floor">Floor</FieldLabel>
                <Input
                  id="room-floor"
                  type="number"
                  min={0}
                  max={20}
                  value={form.floor}
                  onChange={(event) => setForm({ ...form, floor: event.target.value })}
                  className="h-10 rounded-xl"
                />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="room-rent">Monthly rent (৳)</FieldLabel>
                <Input
                  id="room-rent"
                  type="number"
                  min={1000}
                  step={100}
                  value={form.rentTaka}
                  onChange={(event) => setForm({ ...form, rentTaka: event.target.value })}
                  className="h-10 rounded-xl"
                />
                <FieldDescription>Stored as poisha on the server (৳1 = 100 poisha).</FieldDescription>
              </Field>
              {!room && (
                <Field>
                  <FieldLabel htmlFor="room-seats">Seats in this room</FieldLabel>
                  <Select
                    items={seatCountItems}
                    value={form.seats}
                    onValueChange={(value) => setForm({ ...form, seats: value ?? '4' })}
                  >
                    <SelectTrigger id="room-seats" className="h-10 w-full rounded-xl">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {seatCountItems.map((item) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </Field>
              )}
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-3.5 py-3">
              <div>
                <FieldLabel htmlFor="room-ac" className="text-sm">
                  Air conditioned
                </FieldLabel>
                <FieldDescription>Shown as an AC badge to students.</FieldDescription>
              </div>
              <Switch
                id="room-ac"
                checked={form.isAc}
                onCheckedChange={(checked) => setForm({ ...form, isAc: checked })}
              />
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{room ? 'Save room' : 'Add room'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function ManagerHostelRooms({ hostelId }: { hostelId: string }) {
  const { state, currentUser, actions } = useAppStore()
  const [hostelFormOpen, setHostelFormOpen] = React.useState(false)
  const [roomFormOpen, setRoomFormOpen] = React.useState(false)
  const [editingRoom, setEditingRoom] = React.useState<Room | null>(null)
  const [deleteRoomTarget, setDeleteRoomTarget] = React.useState<Room | null>(null)

  if (!currentUser) return null

  const hostel = state.hostels.find(
    (item) => item.id === hostelId && !item.deletedAt && item.managerId === currentUser.id,
  )

  if (!hostel) {
    return (
      <Empty className="border border-dashed border-border bg-card/50 py-16">
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Building2Icon />
          </EmptyMedia>
          <EmptyTitle className="font-display text-lg">Hostel not found</EmptyTitle>
          <EmptyDescription>
            This hostel does not exist or is managed by another account.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <ButtonLink href="/dashboard/manager/hostels">Back to my hostels</ButtonLink>
        </EmptyContent>
      </Empty>
    )
  }

  const rooms = getHostelRooms(state, hostel.id)
  const occupancy = hostelOccupancy(state, hostel.id)

  const openAddRoom = () => {
    setEditingRoom(null)
    setRoomFormOpen(true)
  }

  const openEditRoom = (room: Room) => {
    setEditingRoom(room)
    setRoomFormOpen(true)
  }

  return (
    <>
      <PageHeader
        eyebrow="Rooms & seats"
        title={hostel.name}
        description={
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>
              {hostel.address}, {hostel.area}, {hostel.city}
            </span>
            <span aria-hidden>·</span>
            <span>{genderLabel[hostel.genderType]} hostel</span>
            <span aria-hidden>·</span>
            <ToneBadge tone={hostel.isPublished ? 'success' : 'muted'}>
              {hostel.isPublished ? 'Published' : 'Draft'}
            </ToneBadge>
          </span>
        }
        actions={
          <>
            <ButtonLink variant="outline" className="rounded-xl" href={`/hostels/${hostel.id}`}>
              <ExternalLinkIcon data-icon="inline-start" />
              Public page</ButtonLink>
            <Button variant="outline" className="rounded-xl" onClick={() => setHostelFormOpen(true)}>
              Edit hostel
            </Button>
            <Button className="rounded-xl" onClick={openAddRoom}>
              <PlusIcon data-icon="inline-start" />
              Add room
            </Button>
          </>
        }
      />

      <dl className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Rooms', value: String(rooms.length) },
          { label: 'Seats', value: String(occupancy.totalSeats) },
          {
            label: 'Occupied or held',
            value: `${occupancy.occupied + occupancy.held} (${occupancy.occupancyRate}%)`,
          },
          { label: 'Free seats', value: String(occupancy.available) },
        ].map((item) => (
          <div key={item.label} className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10">
            <dt className="text-xs text-muted-foreground">{item.label}</dt>
            <dd className="mt-1 font-display text-2xl leading-none font-semibold">{item.value}</dd>
          </div>
        ))}
      </dl>

      {rooms.length === 0 ? (
        <Empty className="border border-dashed border-border bg-card/50 py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <BedSingleIcon />
            </EmptyMedia>
            <EmptyTitle className="font-display text-lg">No rooms in this hostel</EmptyTitle>
            <EmptyDescription>
              Add the first room with its rent and number of seats. Students will see it on the
              public page as soon as the hostel is published.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button onClick={openAddRoom}>
              <PlusIcon data-icon="inline-start" />
              Add the first room
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="flex flex-col gap-4">
          {rooms.map((room) => {
            const seats = getRoomSeats(state, room.id)
            return (
              <article key={room.id} className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-xl font-semibold">Room {room.roomNumber}</h2>
                      {room.isAc ? <ToneBadge tone="info">AC</ToneBadge> : <ToneBadge tone="muted">Fan</ToneBadge>}
                      <ToneBadge tone="muted">Floor {room.floor}</ToneBadge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {formatTaka(room.monthlyRent)} / month · {seats.length} seat
                      {seats.length === 1 ? '' : 's'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button variant="outline" size="sm" className="rounded-lg" onClick={() => openEditRoom(room)}>
                      <PencilIcon data-icon="inline-start" />
                      Edit room
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Delete room ${room.roomNumber}`}
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                      onClick={() => setDeleteRoomTarget(room)}
                    >
                      <Trash2Icon />
                    </Button>
                  </div>
                </div>

                <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {seats.map((seat) => {
                    const status = getSeatAvailability(state, seat)
                    const activeBooking = getActiveBookingForSeat(state, seat.id)
                    const occupant = activeBooking
                      ? bookingDetails(state, activeBooking.id)?.student?.name
                      : undefined
                    return (
                      <li
                        key={seat.id}
                        className={cn(
                          'flex items-center gap-3 rounded-xl border p-2.5',
                          status === 'AVAILABLE' && 'border-success/30 bg-success/5',
                          status === 'HELD' && 'border-warning/40 bg-warning/8',
                          status === 'OCCUPIED' && 'border-border bg-muted/60',
                          status === 'INACTIVE' && 'border-dashed border-border bg-transparent',
                        )}
                      >
                        <span
                          className={cn(
                            'grid size-9 shrink-0 place-items-center rounded-lg border text-sm font-semibold',
                            status === 'AVAILABLE' && 'border-success/40 bg-success/12 text-foreground',
                            status === 'HELD' && 'border-warning/50 bg-warning/20 text-foreground',
                            status === 'OCCUPIED' && 'border-border bg-card text-muted-foreground',
                            status === 'INACTIVE' && 'border-dashed border-border text-muted-foreground/60',
                          )}
                        >
                          {seat.label}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            {status === 'AVAILABLE' && 'Available'}
                            {status === 'HELD' && 'On hold (pending payment)'}
                            {status === 'OCCUPIED' && `Occupied · ${occupant ?? 'Student'}`}
                            {status === 'INACTIVE' && 'Deactivated'}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {status === 'HELD' && occupant
                              ? `Held by ${occupant}`
                              : status === 'OCCUPIED'
                                ? 'Paid stay'
                                : status === 'AVAILABLE'
                                  ? 'Open for applications'
                                  : 'Hidden from students'}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-0.5">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={
                              seat.isActive
                                ? `Deactivate seat ${seat.label}`
                                : `Reactivate seat ${seat.label}`
                            }
                            title={seat.isActive ? 'Deactivate seat' : 'Reactivate seat'}
                            onClick={() => actions.toggleSeat(seat.id)}
                          >
                            <PowerIcon
                              className={seat.isActive ? 'text-success' : 'text-muted-foreground'}
                            />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            aria-label={`Delete seat ${seat.label}`}
                            title="Delete seat"
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => actions.deleteSeat(seat.id)}
                          >
                            <Trash2Icon />
                          </Button>
                        </div>
                      </li>
                    )
                  })}
                  <li>
                    <button
                      type="button"
                      onClick={() => actions.addSeat(room.id)}
                      className="flex h-full min-h-14 w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-border text-sm font-medium text-muted-foreground transition-colors hover:border-primary/50 hover:bg-primary/5 hover:text-foreground"
                    >
                      <PlusIcon className="size-4" aria-hidden />
                      Add seat to room {room.roomNumber}
                    </button>
                  </li>
                </ul>
              </article>
            )
          })}
        </div>
      )}

      <HostelFormDialog open={hostelFormOpen} onOpenChange={setHostelFormOpen} hostel={hostel} />
      <RoomFormDialog
        open={roomFormOpen}
        onOpenChange={setRoomFormOpen}
        hostelId={hostel.id}
        room={editingRoom}
      />

      <AlertDialog
        open={deleteRoomTarget !== null}
        onOpenChange={(open) => !open && setDeleteRoomTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete room {deleteRoomTarget?.roomNumber}?</AlertDialogTitle>
            <AlertDialogDescription>
              The room is soft-deleted and disappears from the public page. Rooms with an active
              booking cannot be removed until the booking is cancelled or completed.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep room</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteRoomTarget) actions.deleteRoom(deleteRoomTarget.id)
                setDeleteRoomTarget(null)
              }}
            >
              Delete room
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
