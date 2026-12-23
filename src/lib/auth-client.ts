import type { Role } from './types'

/** Client-safe role -> dashboard path map (mirrors the server helper in lib/auth). */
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
