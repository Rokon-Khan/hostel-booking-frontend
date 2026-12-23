'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

import { SESSION_COOKIE, dashboardHome, safeRedirectPath } from '@/lib/auth'
import { createSeedData, demoAccounts } from '@/lib/mock-data'
import type { Role } from '@/lib/types'

const seed = createSeedData()

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/',
  maxAge: 60 * 60 * 24 * 7,
}

async function startSession(userId: string) {
  const store = await cookies()
  store.set(SESSION_COOKIE, userId, COOKIE_OPTIONS)
}

export type AuthFormState = { error?: string; fieldErrors?: Record<string, string> }

function stringValue(formData: FormData, key: string) {
  const value = formData.get(key)
  return typeof value === 'string' ? value.trim() : ''
}

/** One-click demo sign-in (also used by the role switcher inside the dashboards). */
export async function signInDemo(formData: FormData) {
  const userId = stringValue(formData, 'userId')
  const user = seed.users.find((item) => item.id === userId)
  if (!user) redirect('/login?error=unknown')
  if (user.status === 'BLOCKED') redirect('/login?error=blocked')

  await startSession(user.id)
  const requested = stringValue(formData, 'redirectTo')
  const target = requested ? safeRedirectPath(requested, dashboardHome(user.role)) : dashboardHome(user.role)
  redirect(target)
}

export async function signInWithCredentials(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = stringValue(formData, 'email').toLowerCase()
  const password = stringValue(formData, 'password')

  const fieldErrors: Record<string, string> = {}
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fieldErrors.email = 'Enter a valid email address.'
  if (password.length < 6) fieldErrors.password = 'Password must be at least 6 characters.'
  if (Object.keys(fieldErrors).length) return { fieldErrors }

  const user = seed.users.find((item) => item.email.toLowerCase() === email)
  if (!user) {
    return { error: 'No account matches that email. Try one of the demo accounts below.' }
  }
  if (user.status === 'BLOCKED') {
    return { error: 'This account has been blocked. Please contact the admin.' }
  }

  await startSession(user.id)
  redirect(safeRedirectPath(stringValue(formData, 'redirectTo'), dashboardHome(user.role)))
}

export async function registerStudent(
  _prevState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const name = stringValue(formData, 'name')
  const email = stringValue(formData, 'email').toLowerCase()
  const password = stringValue(formData, 'password')
  const confirm = stringValue(formData, 'confirmPassword')

  const fieldErrors: Record<string, string> = {}
  if (name.length < 3) fieldErrors.name = 'Tell us your full name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fieldErrors.email = 'Enter a valid email address.'
  if (password.length < 6) fieldErrors.password = 'Password must be at least 6 characters.'
  if (password !== confirm) fieldErrors.confirmPassword = 'Passwords do not match.'
  if (Object.keys(fieldErrors).length) return { fieldErrors }

  // Registration always creates a STUDENT. In this frontend-only build we sign
  // the visitor in with the sample student account.
  await startSession(demoAccounts.student)
  redirect('/dashboard/student?welcome=1')
}

export async function signOut() {
  const store = await cookies()
  store.delete(SESSION_COOKIE)
  redirect('/')
}

export async function switchDemoRole(role: Role) {
  const map: Record<Role, string> = {
    STUDENT: demoAccounts.student,
    MANAGER: demoAccounts.manager,
    ADMIN: demoAccounts.admin,
  }
  await startSession(map[role])
  redirect(dashboardHome(role))
}
