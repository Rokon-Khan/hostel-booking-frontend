import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/lib/auth'

export default async function ManagerDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireRole('MANAGER')
  return <DashboardShell role="MANAGER">{children}</DashboardShell>
}
