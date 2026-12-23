import { CheckCircle2Icon } from 'lucide-react'

import { SeatTile } from '@/components/shared/seat-tile'
import { formatTaka } from '@/lib/format'
import { getHostelRooms, getRoomSeats, getSeatAvailability } from '@/lib/selectors'
import type { SeedData } from '@/lib/types'

/** A static, real-data preview of the seat picker — the signature element of the brand. */
export function HeroSeatCard({ state }: { state: SeedData }) {
  const hostel = state.hostels.find((item) => item.id === 'h-1')!
  const room = getHostelRooms(state, hostel.id).find((item) => item.roomNumber === '101')!
  const seats = getRoomSeats(state, room.id)

  return (
    <div className="relative w-full max-w-[19rem] rounded-2xl bg-card p-4 shadow-2xl shadow-foreground/12 ring-1 ring-foreground/10">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[0.7rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            Live seat map
          </p>
          <p className="mt-1 font-display text-base font-semibold leading-tight">
            Room {room.roomNumber} · {hostel.name}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold whitespace-nowrap text-primary">
          1 free
        </span>
      </div>

      <div className="mt-4 grid grid-cols-4 gap-2">
        {seats.map((seat) => (
          <SeatTile
            key={seat.id}
            label={seat.label}
            availability={getSeatAvailability(state, seat)}
            disabled
            className="aspect-square"
          />
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-dashed border-border pt-3 text-xs">
        <span className="font-semibold">
          {formatTaka(room.monthlyRent)}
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
