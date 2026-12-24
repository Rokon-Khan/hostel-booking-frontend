import * as React from 'react'
import type { Metadata } from 'next'

import { PaymentSuccessView } from '@/components/payments/payment-success-view'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'

export const metadata: Metadata = {
  title: 'Payment status',
}

export default function PaymentSuccessPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main id="main" className="flex flex-1 items-center justify-center px-4 py-14">
        <React.Suspense fallback={<div className="h-64 w-full max-w-lg animate-pulse rounded-2xl bg-muted" />}>
          <PaymentSuccessView />
        </React.Suspense>
      </main>
      <SiteFooter />
    </div>
  )
}
