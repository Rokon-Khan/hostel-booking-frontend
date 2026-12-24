import { Badge } from '@/components/ui/badge'
import { bookingStatusShort, paymentStatusLabel, roleLabel } from '@/lib/format'
import type { BookingStatus, PaymentStatus, Role, UserStatus } from '@/lib/types'
import { cn } from '@/lib/utils'

type Tone = 'saffron' | 'info' | 'success' | 'primary' | 'danger' | 'muted'

const toneStyles: Record<Tone, { surface: string; dot: string }> = {
  saffron: { surface: 'border-warning/35 bg-warning/12 text-foreground', dot: 'bg-warning' },
  info: { surface: 'border-info/35 bg-info/12 text-foreground', dot: 'bg-info' },
  success: { surface: 'border-success/35 bg-success/12 text-foreground', dot: 'bg-success' },
  primary: { surface: 'border-primary/30 bg-primary/10 text-foreground', dot: 'bg-primary' },
  danger: { surface: 'border-destructive/35 bg-destructive/10 text-foreground', dot: 'bg-destructive' },
  muted: { surface: 'border-border bg-muted text-muted-foreground', dot: 'bg-muted-foreground/60' },
}

const bookingTone: Record<BookingStatus, Tone> = {
  PENDING: 'saffron',
  APPROVED: 'info',
  PAID: 'success',
  COMPLETED: 'primary',
  REJECTED: 'danger',
  CANCELLED: 'muted',
}

const paymentTone: Record<PaymentStatus, Tone> = {
  PENDING: 'saffron',
  PROCESSING: 'info',
  PAID: 'success',
  SUCCEEDED: 'success',
  FAILED: 'danger',
  EXPIRED: 'muted',
  REFUNDED: 'info',
  PARTIALLY_REFUNDED: 'info',
  CANCELLED: 'muted',
}

const roleTone: Record<Role, Tone> = {
  STUDENT: 'muted',
  MANAGER: 'info',
  ADMIN: 'primary',
}

function Dot({ className }: { className: string }) {
  return <span className={cn('size-1.5 shrink-0 rounded-full', className)} aria-hidden />
}

export function StatusBadge({
  status,
  kind = 'booking',
  className,
}: {
  status: BookingStatus | PaymentStatus | Role | UserStatus
  kind?: 'booking' | 'payment' | 'role' | 'user'
  className?: string
}) {
  let tone: Tone = 'muted'
  let label = String(status)

  if (kind === 'booking') {
    const value = status as BookingStatus
    tone = bookingTone[value]
    label = bookingStatusShort[value]
  } else if (kind === 'payment') {
    const value = status as PaymentStatus
    tone = paymentTone[value]
    label = paymentStatusLabel[value]
  } else if (kind === 'role') {
    const value = status as Role
    tone = roleTone[value]
    label = roleLabel[value]
  } else if (kind === 'user') {
    tone = status === 'ACTIVE' ? 'success' : 'danger'
    label = status === 'ACTIVE' ? 'Active' : status === 'BLOCKED' ? 'Blocked' : String(status)
  }

  return (
    <Badge
      variant="outline"
      className={cn('h-6 gap-1.5 rounded-full px-2.5 text-[0.72rem] font-medium', toneStyles[tone].surface, className)}
    >
      <Dot className={toneStyles[tone].dot} />
      {label}
    </Badge>
  )
}

export function ToneBadge({
  tone,
  children,
  className,
}: {
  tone: Tone
  children: React.ReactNode
  className?: string
}) {
  return (
    <Badge
      variant="outline"
      className={cn('h-6 gap-1.5 rounded-full px-2.5 text-[0.72rem] font-medium', toneStyles[tone].surface, className)}
    >
      <Dot className={toneStyles[tone].dot} />
      {children}
    </Badge>
  )
}
