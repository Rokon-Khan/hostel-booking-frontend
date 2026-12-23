import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { AuthShell } from '@/components/auth/auth-shell'
import { RegisterForm } from '@/components/auth/register-form'
import { dashboardHome, getSessionUser } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Create a student account',
  description: 'Create your Thikana student account to apply for hostel seats and pay securely.',
}

export default async function RegisterPage() {
  const session = await getSessionUser()
  if (session && session.status === 'ACTIVE') {
    redirect(dashboardHome(session.role))
  }

  return (
    <AuthShell
      image="/images/hostels/aparajita.jpg"
      imageAlt="Aparajita Girls' Hostel on a leafy street in Lalmatia, Dhaka"
      quote="The location in Lalmatia is unbeatable — buses everywhere. Laundry service is reliable."
      author="Nabila Rahman"
      authorDetail="Aparajita Girls' Hostel, Dhaka"
    >
      <RegisterForm />
    </AuthShell>
  )
}
