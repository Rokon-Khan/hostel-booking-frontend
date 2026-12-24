import * as React from 'react'
import type { Metadata } from 'next'

import { AuthShell } from '@/components/auth/auth-shell'
import { ResetPasswordForm } from '@/components/auth/reset-password-form'

export const metadata: Metadata = {
  title: 'Reset password',
}

export default function ResetPasswordPage() {
  return (
    <AuthShell
      image="/images/hostels/aparajita.jpg"
      imageAlt="Aparajita Girls' Hostel in Lalmatia, Dhaka"
      quote="Set a strong new password to get right back into your dashboard."
      author="Thikana Security"
      authorDetail="Protected by expiring OTP codes"
    >
      <React.Suspense fallback={<div className="h-64 animate-pulse rounded-2xl bg-muted" />}>
        <ResetPasswordForm />
      </React.Suspense>
    </AuthShell>
  )
}
