import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

import { createSeedData } from './mock-data'
import type { Role, User } from './types'

export const SESSION_COOKIE = 'thikana_uid'

const serverSeed = createSeedData()

/**
 * Mock session lookup. The real backend stores a JWT in an httpOnly cookie and
 * resolves the user (role + status included) from the database on every request.
 */
export async function getSessionUser(): Promise<User | null> {
  const store = await cookies()
  const id = store.get(SESSION_COOKIE)?.value
  if (!id) return null
  return serverSeed.users.find((user) => user.id === id) ?? null
}

/**
 * Frontend guard for dashboard routes. This is UX only — Express re-checks the
 * role and record ownership on every API call.
 */
export async function requireRole(role: Role): Promise<User> {
  const user = await getSessionUser()
  if (!user) redirect(`/login?redirect=${encodeURIComponent(dashboardHome(role))}`)
  if (user.status === 'BLOCKED') redirect('/login?error=blocked')
  if (user.role !== role) redirect(dashboardHome(user.role))
  return user
}

export function dashboardHome(role: Role): string {
  switch (role) {
    case 'ADMIN':
      return '/dashboard/admin'
    case 'MANAGER':
      return '/dashboard/manager'
    default:
      return '/dashboard/student'
  }
}

/** Only same-origin relative paths are allowed as a post-login destination. */
export function safeRedirectPath(target: unknown, fallback = '/dashboard'): string {
  if (typeof target !== 'string' || !target) return fallback
  if (!target.startsWith('/') || target.startsWith('//') || target.includes('\\')) {
    return fallback
  }
  return target
}
