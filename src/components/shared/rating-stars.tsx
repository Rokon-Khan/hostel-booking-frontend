import { StarIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

export function RatingStars({
  value,
  size = 'sm',
  className,
}: {
  value: number
  size?: 'sm' | 'md' | 'lg'
  className?: string
}) {
  const dimension = size === 'lg' ? 'size-5' : size === 'md' ? 'size-4' : 'size-3.5'
  return (
    <span className={cn('inline-flex items-center gap-0.5', className)} aria-hidden>
      {[1, 2, 3, 4, 5].map((star) => (
        <StarIcon
          key={star}
          className={cn(
            dimension,
            value >= star - 0.25
              ? 'fill-saffron text-saffron'
              : 'fill-transparent text-border',
          )}
        />
      ))}
    </span>
  )
}
