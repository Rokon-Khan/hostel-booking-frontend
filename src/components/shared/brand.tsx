import Link from 'next/link'
import { BedDoubleIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

export function Brand({
  className,
  href = '/',
  compact = false,
}: {
  className?: string
  href?: string
  compact?: boolean
}) {
  return (
    <Link
      href={href}
      className={cn('group inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-3 focus-visible:ring-ring/50', className)}
      aria-label="Thikana home"
    >
      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground shadow-sm transition-transform group-hover:-rotate-3">
        <BedDoubleIcon className="size-4.5" aria-hidden />
      </span>
      {!compact && (
        <span className="font-display text-[1.35rem] leading-none font-semibold tracking-tight text-foreground">
          thikana<span className="text-primary">.</span>
        </span>
      )}
    </Link>
  )
}
