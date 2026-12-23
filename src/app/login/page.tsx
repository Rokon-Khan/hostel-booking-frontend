import type { Metadata } from 'next'
import { redirect } from 'next/navigation'

import { AuthShell } from '@/components/auth/auth-shell'
import { LoginForm } from '@/components/auth/login-form'
import { dashboardHome, getSessionUser, safeRedirectPath } from '@/lib/auth'

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to Thikana to manage your hostel application, payments or listings.',
}

type SearchParams = Record<string, string | string[] | undefined>

export default async function LoginPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const params = await searchParams
  const redirectParam = typeof params.redirect === 'string' ? params.redirect : undefined
  const errorParam = typeof params.error === 'string' ? params.error : undefined

  const session = await getSessionUser()
  if (session && session.status === 'ACTIVE') {
    redirect(safeRedirectPath(redirectParam, dashboardHome(session.role)))
  }

  const initialError =
    errorParam === 'blocked'
      ? 'That account has been blocked. Contact the admin if you think this is a mistake.'
      : errorParam === 'unknown'
        ? 'We could not find that demo account.'
        : undefined

  return (
    <AuthShell
      image="/images/hostels/shapla.jpg"
      imageAlt="Shapla Girls' Home, a secure girls' hostel in Jashore"
      quote="Felt safe from day one — CCTV at every entrance and a resident warden. The attached bathroom is a big plus."
      author="Sadia Islam"
      authorDetail="Shapla Girls' Home, Jashore"
    >
      <LoginForm redirectTo={redirectParam} initialError={initialError} />
    </AuthShell>
  )
}
