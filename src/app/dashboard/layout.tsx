import { redirect } from 'next/navigation'

import { getSessionUser } from '@/lib/auth'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser()
  if (!user) redirect('/login?redirect=%2Fdashboard')
  if (user.status === 'BLOCKED') redirect('/login?error=blocked')

  return <>{children}</>
}
