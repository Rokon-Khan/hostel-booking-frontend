import { redirect } from 'next/navigation'

import { fetchCurrentUser } from '@/service/authService/authService'
import type { Role, User } from './types'

export async function getSessionUser(): Promise<User | null> {
  return fetchCurrentUser()
}

export async function requireRole(role: Role): Promise<User> {
  const user = await getSessionUser()
  if (!user) {
    redirect(`/login?redirect=${encodeURIComponent(dashboardHome(role))}`)
  }
  if (user.status === 'BLOCKED') {
    redirect('/login?error=blocked')
  }
  // ADMIN can access all dashboards
  if (user.role !== role && user.role !== 'ADMIN') {
    redirect(dashboardHome(user.role))
  }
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

export function safeRedirectPath(target: unknown, fallback = '/dashboard'): string {
  if (typeof target !== 'string' || !target) return fallback
  if (!target.startsWith('/') || target.startsWith('//') || target.includes('\\')) {
    return fallback
  }
  return target
}
