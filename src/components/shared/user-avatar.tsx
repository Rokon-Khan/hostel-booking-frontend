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
  const isLocalPreview =
    Boolean(src) &&
    (src!.startsWith('blob:') || src!.startsWith('data:image/'))
  const validRemoteSrc =
    src &&
    (src.startsWith('https://') || src.startsWith('http://')) &&
    !src.includes('example.jpg')
      ? src
      : undefined

  if (isLocalPreview && src) {
    return (
      <div
        className={cn(
          'relative flex size-9 shrink-0 overflow-hidden rounded-[22%] border border-border bg-muted select-none',
          className,
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={name} className="size-full object-cover" />
      </div>
    )
  }

  return (
    <Avatar
      className={cn(
        'size-9 rounded-[22%] after:rounded-[22%]',
        className,
      )}
    >
      {validRemoteSrc && (
        <AvatarImage
          src={validRemoteSrc}
          alt={name}
          className="rounded-[22%] object-cover"
        />
      )}
      <AvatarFallback
        className={cn(
          'rounded-[22%] font-display text-sm font-semibold',
          roleTint[role],
        )}
      >
        {initials(name)}
      </AvatarFallback>
    </Avatar>
  )
}
