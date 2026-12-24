'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import {
  BedSingleIcon,
  ExternalLinkIcon,
  PencilIcon,
  PlusIcon,
  PowerIcon,
  Trash2Icon,
} from 'lucide-react'
import { toast } from 'sonner'

import { HostelFormDialog } from '@/components/dashboard/hostel-form-dialog'
import { PageHeader } from '@/components/dashboard/page-header'
import { ButtonLink } from '@/components/shared/button-link'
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
import { Spinner } from '@/components/ui/spinner'
import { Switch } from '@/components/ui/switch'
import { formatTaka, genderLabel } from '@/lib/format'
import type { Hostel, Room, Seat, User } from '@/lib/types'
import { cn } from '@/lib/utils'
import {
  addRoom,
  addSeat,
  deleteRoom,
  deleteSeat,
  updateRoom,
  updateSeat,
} from '@/service/hostelService'

const seatCountItems = Array.from({ length: 6 }, (_, i) => ({
  value: String(i + 1),
  label: `${i + 1} seat${i === 0 ? '' : 's'}`,
}))

function RoomFormDialog({
  open,
  onOpenChange,
  hostelId,
  room,
  onSuccess,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  hostelId: string
  room: Room | null
  onSuccess: () => void
}) {
  const [roomNumber, setRoomNumber] = React.useState('')
  const [floor, setFloor] = React.useState('1')
  const [isAc, setIsAc] = React.useState(false)
  const [rentTaka, setRentTaka] = React.useState('3500')
  const [seats, setSeats] = React.useState('4')
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    if (!open) return
    if (room) {
      setRoomNumber(room.roomNumber)
      setFloor(String(room.floor))
      setIsAc(room.isAc)
      setRentTaka(String(Math.round(room.monthlyRent / 100)))
    } else {
      setRoomNumber('')
      setFloor('1')
      setIsAc(false)
      setRentTaka('3500')
      setSeats('4')
    }
  }, [open, room])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    const floorNum = Number(floor)
    const rentNum = Number(rentTaka)
    if (!roomNumber.trim()) {
      toast.error('Room number is required.')
      return
    }
    if (!Number.isFinite(rentNum) || rentNum < 1000) {
      toast.error('Monthly rent must be at least ৳1,000.')
      return
    }

    setSaving(true)
    const rentPoisha = Math.round(rentNum) * 100
    const res = room
      ? await updateRoom(room.id, hostelId, {
          roomNumber: roomNumber.trim(),
          floor: floorNum,
          isAc,
          monthlyRent: rentPoisha,
        })
      : await addRoom(hostelId, {
          roomNumber: roomNumber.trim(),
          floor: floorNum,
          isAc,
          monthlyRent: rentPoisha,
          seats: Number(seats),
        })
    setSaving(false)

    if (res.success) {
      toast.success(room ? 'Room updated!' : 'Room added!')
      onOpenChange(false)
      onSuccess()
    } else {
      toast.error(res.message || 'Could not save room.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={(o) => !saving && onOpenChange(o)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{room ? `Edit room ${room.roomNumber}` : 'Add a room'}</DialogTitle>
          <DialogDescription>Existing bookings keep the rent snapshot from apply time.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <FieldGroup>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="room-num">Room number</FieldLabel>
                <Input id="room-num" value={roomNumber} onChange={(e) => setRoomNumber(e.target.value)} className="h-10 rounded-xl" />
              </Field>
              <Field>
                <FieldLabel htmlFor="room-floor">Floor</FieldLabel>
                <Input id="room-floor" type="number" min={0} max={30} value={floor} onChange={(e) => setFloor(e.target.value)} className="h-10 rounded-xl" />
              </Field>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="room-rent">Monthly rent (৳)</FieldLabel>
                <Input id="room-rent" type="number" min={1000} step={100} value={rentTaka} onChange={(e) => setRentTaka(e.target.value)} className="h-10 rounded-xl" />
                <FieldDescription>Stored as poisha on the server.</FieldDescription>
              </Field>
              {!room && (
                <Field>
                  <FieldLabel htmlFor="room-seats">Seats</FieldLabel>
                  <Select items={seatCountItems} value={seats} onValueChange={(v) => setSeats(v ?? '4')}>
                    <SelectTrigger id="room-seats" className="h-10 w-full rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent><SelectGroup>{seatCountItems.map((i) => <SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>)}</SelectGroup></SelectContent>
                  </Select>
                </Field>
              )}
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-3.5 py-3">
              <FieldLabel htmlFor="room-ac" className="text-sm">Air conditioned</FieldLabel>
              <Switch id="room-ac" checked={isAc} onCheckedChange={setIsAc} />
            </div>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>
              {saving ? <Spinner /> : null}
              {room ? 'Save room' : 'Add room'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export function ManagerHostelRooms({
  hostel,
  rooms,
  managers,
}: {
  hostel: Hostel
  rooms: Room[]
  managers?: User[]
}) {
  const router = useRouter()
  const [hostelFormOpen, setHostelFormOpen] = React.useState(false)
  const [roomFormOpen, setRoomFormOpen] = React.useState(false)
  const [editingRoom, setEditingRoom] = React.useState<Room | null>(null)
  const [deleteRoomTarget, setDeleteRoomTarget] = React.useState<Room | null>(null)

  const handleToggleSeat = async (seat: Seat) => {
    const res = await updateSeat(seat.id, hostel.id, { isActive: !seat.isActive })
    if (res.success) {
      toast.success(seat.isActive ? `Seat ${seat.label} deactivated.` : `Seat ${seat.label} reactivated.`)
      router.refresh()
    } else {
      toast.error(res.message || 'Could not update seat.')
    }
  }

  const handleDeleteSeat = async (seat: Seat) => {
    const res = await deleteSeat(seat.id, hostel.id)
    if (res.success) {
      toast.success(`Seat ${seat.label} removed.`)
      router.refresh()
    } else {
      toast.error(res.message || 'Could not remove seat.')
    }
  }

  const handleAddSeat = async (roomId: string) => {
    const res = await addSeat(roomId, hostel.id)
    if (res.success) {
      toast.success('Seat added!')
      router.refresh()
    } else {
      toast.error(res.message || 'Could not add seat.')
    }
  }

  const confirmDeleteRoom = async () => {
    if (!deleteRoomTarget) return
    const res = await deleteRoom(deleteRoomTarget.id, hostel.id)
    setDeleteRoomTarget(null)
    if (res.success) {
      toast.success('Room removed.')
      router.refresh()
    } else {
      toast.error(res.message || 'Cannot delete room with active bookings.')
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Rooms & seats"
        title={hostel.name}
        description={
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span>{hostel.address}, {hostel.area}, {hostel.city}</span>
            <span>·</span>
            <span>{genderLabel[hostel.genderType]} hostel</span>
            <span>·</span>
            <ToneBadge tone={hostel.isPublished ? 'success' : 'muted'}>
              {hostel.isPublished ? 'Published' : 'Draft'}
            </ToneBadge>
          </span>
        }
        actions={
          <>
            <ButtonLink variant="outline" className="rounded-xl" href={`/hostels/${hostel.id}`}>
              <ExternalLinkIcon data-icon="inline-start" /> Public page
            </ButtonLink>
            <Button variant="outline" className="rounded-xl" onClick={() => setHostelFormOpen(true)}>
              Edit hostel
            </Button>
            <Button className="rounded-xl" onClick={() => { setEditingRoom(null); setRoomFormOpen(true) }}>
              <PlusIcon data-icon="inline-start" /> Add room
            </Button>
          </>
        }
      />

      <dl className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: 'Rooms', value: String(rooms.length) },
          { label: 'Seats', value: String(hostel.totalSeats ?? 0) },
          { label: 'Occupied or held', value: `${(hostel.occupiedSeats ?? 0) + (hostel.heldSeats ?? 0)} (${hostel.occupancyRate ?? 0}%)` },
          { label: 'Free seats', value: String(hostel.availableSeats ?? 0) },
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
            <EmptyMedia variant="icon"><BedSingleIcon /></EmptyMedia>
            <EmptyTitle className="font-display text-lg">No rooms yet</EmptyTitle>
            <EmptyDescription>Add your first room with rent and seats.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button onClick={() => { setEditingRoom(null); setRoomFormOpen(true) }}>
              <PlusIcon data-icon="inline-start" /> Add first room
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="flex flex-col gap-4">
          {rooms.map((room) => {
            const seats = room.seats ?? []
            return (
              <article key={room.id} className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="font-display text-xl font-semibold">Room {room.roomNumber}</h2>
                      <ToneBadge tone={room.isAc ? 'info' : 'muted'}>{room.isAc ? 'AC' : 'Fan'}</ToneBadge>
                      <ToneBadge tone="muted">Floor {room.floor}</ToneBadge>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {formatTaka(room.monthlyRent)} / month · {seats.length} seats
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button variant="outline" size="sm" className="rounded-lg" onClick={() => { setEditingRoom(room); setRoomFormOpen(true) }}>
                      <PencilIcon data-icon="inline-start" /> Edit room
                    </Button>
                    <Button variant="ghost" size="icon-sm" className="text-destructive" onClick={() => setDeleteRoomTarget(room)}>
                      <Trash2Icon />
                    </Button>
                  </div>
                </div>

                <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {seats.map((seat) => {
                    const status = seat.availability ?? (seat.isActive ? 'AVAILABLE' : 'INACTIVE')
                    return (
                      <li
                        key={seat.id}
                        className={cn(
                          'flex items-center gap-3 rounded-xl border p-2.5',
                          status === 'AVAILABLE' && 'border-success/30 bg-success/5',
                          status === 'HELD' && 'border-warning/40 bg-warning/8',
                          status === 'OCCUPIED' && 'border-border bg-muted/60',
                          status === 'INACTIVE' && 'border-dashed border-border',
                        )}
                      >
                        <span className="grid size-9 shrink-0 place-items-center rounded-lg border text-sm font-semibold">
                          {seat.label}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">
                            {status === 'AVAILABLE' && 'Available'}
                            {status === 'HELD' && 'On hold'}
                            {status === 'OCCUPIED' && `Occupied · ${seat.activeBooking?.student?.fullName ?? 'Student'}`}
                            {status === 'INACTIVE' && 'Deactivated'}
                          </p>
                          <p className="truncate text-xs text-muted-foreground">
                            {status === 'HELD' && seat.activeBooking?.student?.fullName
                              ? `Held by ${seat.activeBooking.student.fullName}`
                              : status === 'OCCUPIED'
                                ? 'Paid stay'
                                : status === 'AVAILABLE'
                                  ? 'Open'
                                  : 'Hidden'}
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-0.5">
                          <Button variant="ghost" size="icon-sm" onClick={() => handleToggleSeat(seat)}>
                            <PowerIcon className={seat.isActive ? 'text-success' : 'text-muted-foreground'} />
                          </Button>
                          <Button variant="ghost" size="icon-sm" className="text-destructive" onClick={() => handleDeleteSeat(seat)}>
                            <Trash2Icon />
                          </Button>
                        </div>
                      </li>
                    )
                  })}
                  <li>
                    <button
                      type="button"
                      onClick={() => handleAddSeat(room.id)}
                      className="flex h-full min-h-14 w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-border text-sm font-medium text-muted-foreground hover:border-primary/50 hover:bg-primary/5 hover:text-foreground"
                    >
                      <PlusIcon className="size-4" /> Add seat
                    </button>
                  </li>
                </ul>
              </article>
            )
          })}
        </div>
      )}

      <HostelFormDialog open={hostelFormOpen} onOpenChange={setHostelFormOpen} hostel={hostel} managers={managers} onSuccess={() => router.refresh()} />
      <RoomFormDialog open={roomFormOpen} onOpenChange={setRoomFormOpen} hostelId={hostel.id} room={editingRoom} onSuccess={() => router.refresh()} />

      <AlertDialog open={!!deleteRoomTarget} onOpenChange={(o) => !o && setDeleteRoomTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete room {deleteRoomTarget?.roomNumber}?</AlertDialogTitle>
            <AlertDialogDescription>Blocked if any seat has an active booking.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep room</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteRoom}>Delete room</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
