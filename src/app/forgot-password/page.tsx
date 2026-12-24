import type { Metadata } from 'next'

import { AuthShell } from '@/components/auth/auth-shell'
import { ForgotPasswordForm } from '@/components/auth/forgot-password-form'

export const metadata: Metadata = {
  title: 'Forgot password',
}

export default function ForgotPasswordPage() {
  return (
    <AuthShell
      image="/images/hostels/campus-view.jpg"
      imageAlt="Campus View Residence in Jashore"
      quote="Forgot your password? We will email you a one-time reset code in seconds."
      author="Thikana Support"
      authorDetail="Codes expire after 5 minutes"
    >
      <ForgotPasswordForm />
    </AuthShell>
  )
}
