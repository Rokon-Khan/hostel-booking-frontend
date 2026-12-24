import { CheckCircle2Icon } from 'lucide-react'

import { SeatTile } from '@/components/shared/seat-tile'
import { formatTaka } from '@/lib/format'
import type { Hostel, Room } from '@/lib/types'

/** Live seat-map preview card on the hero banner. */
export function HeroSeatCard({
  hostel,
  room,
}: {
  hostel?: Hostel | null
  room?: Room | null
}) {
  const seats = room?.seats ?? [
    { id: 's1', roomId: 'r', label: 'A', isActive: true, availability: 'OCCUPIED' as const, createdAt: '' },
    { id: 's2', roomId: 'r', label: 'B', isActive: true, availability: 'HELD' as const, createdAt: '' },
    { id: 's3', roomId: 'r', label: 'C', isActive: true, availability: 'OCCUPIED' as const, createdAt: '' },
    { id: 's4', roomId: 'r', label: 'D', isActive: true, availability: 'AVAILABLE' as const, createdAt: '' },
  ]
  const freeCount = seats.filter((s) => (s.availability ?? 'AVAILABLE') === 'AVAILABLE').length

  return (
    <div className="relative w-full max-w-[19rem] rounded-2xl bg-card p-4 shadow-2xl shadow-foreground/12 ring-1 ring-foreground/10">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.7rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            Live seat map
          </p>
          <p className="mt-1 font-display text-base font-semibold leading-tight">
            {room ? `Room ${room.roomNumber}` : 'Room 101'} · {hostel?.name ?? "Green Acre Boys' Hostel"}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-primary">
          {freeCount} free
        </span>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2">
        {seats.slice(0, 8).map((seat) => (
          <SeatTile
            key={seat.id}
            label={seat.label}
            availability={seat.availability ?? 'AVAILABLE'}
            disabled
            className="aspect-square"
          />
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-dashed border-border pt-3 text-xs">
        <span className="font-semibold">
          {formatTaka(room?.monthlyRent ?? 350000)}
          <span className="font-normal text-muted-foreground">/mo</span>
        </span>
        <span className="ml-auto flex items-center gap-1 text-[0.68rem] text-muted-foreground">
          <span className="size-2 rounded-full bg-primary/70" aria-hidden /> Occupied
        </span>
        <span className="flex items-center gap-1 text-[0.68rem] text-muted-foreground">
          <span className="size-2 rounded-full bg-warning" aria-hidden /> Held
        </span>
        <span className="flex items-center gap-1 text-[0.68rem] text-muted-foreground">
          <span className="size-2 rounded-full border border-primary/50 bg-primary/10" aria-hidden /> Free
        </span>
      </div>

      <div className="absolute -top-4 -right-3 flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground shadow-lg sm:-right-6">
        <CheckCircle2Icon className="size-3.5" aria-hidden />
        Application approved
      </div>
    </div>
  )
}
