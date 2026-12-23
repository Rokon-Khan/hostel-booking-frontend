import { BedSingleIcon } from 'lucide-react'

import type { SeatAvailability } from '@/lib/selectors'
import { cn } from '@/lib/utils'

export const seatAvailabilityStyles: Record<SeatAvailability, string> = {
  AVAILABLE: 'border-primary/40 bg-primary/8 text-foreground hover:border-primary hover:bg-primary/15',
  HELD: 'border-warning/50 bg-warning/15 text-foreground',
  OCCUPIED: 'border-border bg-muted text-muted-foreground',
  INACTIVE: 'border-dashed border-border bg-transparent text-muted-foreground/60',
}

export const seatAvailabilityLabel: Record<SeatAvailability, string> = {
  AVAILABLE: 'Available',
  HELD: 'On hold',
  OCCUPIED: 'Occupied',
  INACTIVE: 'Inactive',
}

export function SeatTile({
  label,
  availability,
  selected = false,
  disabled = false,
  className,
  ...props
}: React.ComponentProps<'button'> & {
  label: string
  availability: SeatAvailability
  selected?: boolean
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      disabled={disabled || availability !== 'AVAILABLE'}
      className={cn(
        'group/seat relative flex aspect-square min-w-11 flex-col items-center justify-center gap-0.5 rounded-xl border text-sm font-semibold transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/60 disabled:cursor-not-allowed',
        seatAvailabilityStyles[availability],
        selected &&
          'border-primary bg-primary text-primary-foreground ring-3 ring-primary/25 hover:bg-primary',
        className,
      )}
      {...props}
    >
      <BedSingleIcon
        className={cn('size-3.5 opacity-70', availability === 'OCCUPIED' && 'opacity-40')}
        aria-hidden
      />
      <span>{label}</span>
      <span className="sr-only">{seatAvailabilityLabel[availability]}</span>
    </button>
  )
}
