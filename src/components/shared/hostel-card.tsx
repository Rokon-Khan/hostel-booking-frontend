import Link from 'next/link'
import { MapPinIcon, StarIcon } from 'lucide-react'

import { formatTaka, genderLabel, safeImageUrl } from '@/lib/format'
import type { Hostel } from '@/lib/types'
import { cn } from '@/lib/utils'

export function HostelCard({
  hostel,
  className,
  priority = false,
}: {
  hostel: Hostel
  className?: string
  priority?: boolean
}) {
  const avgRating = hostel.avgRating ?? 0
  const reviewCount = hostel.reviewCount ?? 0
  const rent = hostel.minRent ?? null
  const free = hostel.availableSeats ?? 0
  const isBoys = hostel.genderType === 'MALE'
  const imgSrc = safeImageUrl(hostel.imageUrl)

  return (
    <article
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10 transition duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-foreground/5 hover:ring-primary/35',
        className,
      )}
    >
      <div className="relative aspect-[16/11] overflow-hidden bg-muted">
        {imgSrc ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imgSrc}
            alt={`${hostel.name} in ${hostel.area}, ${hostel.city}`}
            loading={priority ? 'eager' : 'lazy'}
            className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="grid-paper flex size-full items-center justify-center text-xs font-medium text-muted-foreground">
            No cover photo yet
          </div>
        )}
        <div className="absolute inset-x-0 top-0 flex items-start justify-between p-3">
          <span
            className={cn(
              'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm backdrop-blur',
              isBoys
                ? 'bg-primary/90 text-primary-foreground'
                : 'bg-saffron/95 text-saffron-foreground',
            )}
          >
            {genderLabel[hostel.genderType]}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-background/90 px-2.5 py-1 text-xs font-semibold text-foreground shadow-sm backdrop-blur">
            {reviewCount > 0 ? (
              <>
                <StarIcon className="size-3.5 fill-saffron text-saffron" aria-hidden />
                {avgRating.toFixed(1)}
                <span className="font-normal text-muted-foreground">({reviewCount})</span>
              </>
            ) : (
              'New listing'
            )}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div>
          <h3 className="font-display text-lg leading-snug font-semibold text-balance">
            <Link
              href={`/hostels/${hostel.id}`}
              className="outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-3 focus-visible:after:ring-ring/60"
            >
              {hostel.name}
            </Link>
          </h3>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <MapPinIcon className="size-3.5 shrink-0" aria-hidden />
            {hostel.area}, {hostel.city}
          </p>
        </div>

        <ul className="flex flex-wrap gap-1.5" aria-label="Amenities">
          {hostel.amenities.slice(0, 3).map((amenity) => (
            <li
              key={amenity}
              className="rounded-md bg-secondary px-2 py-0.5 text-xs font-medium text-secondary-foreground"
            >
              {amenity}
            </li>
          ))}
          {hostel.amenities.length > 3 && (
            <li className="rounded-md px-2 py-0.5 text-xs text-muted-foreground">
              +{hostel.amenities.length - 3} more
            </li>
          )}
        </ul>

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-border/70 pt-3">
          <div>
            <p className="text-xs text-muted-foreground">Rent from</p>
            <p className="font-display text-xl font-semibold tracking-tight">
              {rent ? formatTaka(rent) : '—'}
              <span className="font-sans text-xs font-normal text-muted-foreground"> /month</span>
            </p>
          </div>
          <p
            className={cn(
              'rounded-full px-2.5 py-1 text-xs font-medium',
              free === 0
                ? 'bg-muted text-muted-foreground'
                : free <= 3
                  ? 'bg-warning/15 text-foreground'
                  : 'bg-success/12 text-foreground',
            )}
          >
            {free === 0 ? 'Waitlist only' : `${free} seat${free === 1 ? '' : 's'} free`}
          </p>
        </div>
      </div>
    </article>
  )
}
