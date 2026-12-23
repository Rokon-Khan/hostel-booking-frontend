import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/lib/auth'

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireRole('ADMIN')
  return <DashboardShell role="ADMIN">{children}</DashboardShell>
}
