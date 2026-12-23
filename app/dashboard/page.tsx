import { redirect } from 'next/navigation'

import { dashboardHome, getSessionUser } from '@/lib/auth'

export default async function DashboardIndexPage() {
  const user = await getSessionUser()
  if (!user) redirect('/login?redirect=%2Fdashboard')
  redirect(dashboardHome(user.role))
}
