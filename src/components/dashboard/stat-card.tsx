import type { LucideIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

type Tone = 'primary' | 'info' | 'saffron' | 'success' | 'danger'

const toneStyles: Record<Tone, string> = {
  primary: 'bg-primary/10 text-primary',
  info: 'bg-info/12 text-info',
  saffron: 'bg-warning/18 text-foreground',
  success: 'bg-success/12 text-success',
  danger: 'bg-destructive/12 text-destructive',
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  tone = 'primary',
  className,
}: {
  label: string
  value: React.ReactNode
  hint?: React.ReactNode
  icon: LucideIcon
  tone?: Tone
  className?: string
}) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-2xl bg-card p-4 ring-1 ring-foreground/10 sm:p-5',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span className={cn('grid size-9 shrink-0 place-items-center rounded-xl', toneStyles[tone])}>
          <Icon className="size-4.5" aria-hidden />
        </span>
      </div>
      <div>
        <p className="font-display text-3xl leading-none font-semibold tracking-tight">{value}</p>
        {hint && <p className="mt-2 text-xs text-muted-foreground">{hint}</p>}
      </div>
    </div>
  )
}
