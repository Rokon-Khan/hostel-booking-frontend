import * as React from 'react'
import type { Metadata } from 'next'

import { AuthShell } from '@/components/auth/auth-shell'
import { VerifyEmailForm } from '@/components/auth/verify-email-form'

export const metadata: Metadata = {
  title: 'Verify email',
}

export default function VerifyEmailPage() {
  return (
    <AuthShell
      image="/images/hostels/green-acre.jpg"
      imageAlt="Green Acre Boys' Hostel courtyard in Jashore"
      quote="Confirm your email once and you are ready to browse seats and apply in minutes."
      author="Thikana Security"
      authorDetail="Verified student accounts"
    >
      <React.Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-muted" />}>
        <VerifyEmailForm />
      </React.Suspense>
    </AuthShell>
  )
}
