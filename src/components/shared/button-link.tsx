import Link from 'next/link'
import type { VariantProps } from 'class-variance-authority'

import { buttonVariants } from '@/components/ui/button'
import { cn } from '@/lib/utils'

/**
 * A real link that looks like a button. Navigation stays a link for keyboards
 * and screen readers, instead of a button with link behaviour bolted on.
 */
export function ButtonLink({
  variant = 'default',
  size = 'default',
  className,
  ...props
}: React.ComponentProps<typeof Link> & VariantProps<typeof buttonVariants>) {
  return <Link data-slot="button" className={cn(buttonVariants({ variant, size }), className)} {...props} />
}
