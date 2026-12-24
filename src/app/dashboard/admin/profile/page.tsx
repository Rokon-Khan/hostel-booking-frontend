import { redirect } from 'next/navigation'

import { ProfileView } from '@/components/dashboard/profile-view'
import { getSessionUser } from '@/lib/auth'

export default async function AdminProfilePage() {
  const user = await getSessionUser()
  if (!user) redirect('/login?redirect=/dashboard/admin/profile')
  return <ProfileView initialUser={user} />
}
