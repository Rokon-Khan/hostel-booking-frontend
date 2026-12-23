import { DashboardShell } from '@/components/dashboard/dashboard-shell'
import { requireRole } from '@/lib/auth'

export default async function StudentDashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requireRole('STUDENT')
  return <DashboardShell role="STUDENT">{children}</DashboardShell>
}
