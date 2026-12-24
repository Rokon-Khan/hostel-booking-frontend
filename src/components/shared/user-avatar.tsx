import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { initials } from '@/lib/format'
import type { Role } from '@/lib/types'
import { cn } from '@/lib/utils'

const roleTint: Record<Role, string> = {
  STUDENT: 'bg-primary/12 text-primary',
  MANAGER: 'bg-info/12 text-info',
  ADMIN: 'bg-saffron/25 text-saffron-foreground dark:text-saffron',
}

export function UserAvatar({
  name,
  role = 'STUDENT',
  src,
  className,
}: {
  name: string
  role?: Role
  src?: string | null
  className?: string
}) {
  const validSrc =
    src && (src.startsWith('https://') || src.startsWith('http://')) && !src.includes('example.jpg')
      ? src
      : undefined

  return (
    <Avatar className={cn('size-9', className)}>
      {validSrc && <AvatarImage src={validSrc} alt={name} className="object-cover" />}
      <AvatarFallback className={cn('font-display text-sm font-semibold', roleTint[role])}>
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  )
}
