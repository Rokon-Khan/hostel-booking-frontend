import type { Metadata } from 'next'
import { XCircleIcon } from 'lucide-react'

import { ButtonLink } from '@/components/shared/button-link'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'

export const metadata: Metadata = {
  title: 'Payment cancelled',
}

export default function PaymentCancelPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main id="main" className="flex flex-1 items-center justify-center px-4 py-14">
        <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-2xl bg-card p-10 text-center ring-1 ring-foreground/10">
          <div className="grid size-16 place-items-center rounded-2xl bg-muted text-muted-foreground">
            <XCircleIcon className="size-8" />
          </div>
          <h1 className="font-display text-2xl font-semibold">Checkout cancelled</h1>
          <p className="text-sm text-muted-foreground">
            No charge was made. Your approved seat remains held until the 48-hour payment deadline
            expires.
          </p>
          <ButtonLink href="/dashboard/student/bookings" className="mt-2 rounded-xl">
            Return to my bookings
          </ButtonLink>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
