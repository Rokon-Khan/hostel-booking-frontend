import { redirect } from 'next/navigation'

import { ProfileView } from '@/components/dashboard/profile-view'
import { getSessionUser } from '@/lib/auth'

export default async function StudentProfilePage() {
  const user = await getSessionUser()
  if (!user) redirect('/login?redirect=/dashboard/student/profile')
  return <ProfileView initialUser={user} />
}
