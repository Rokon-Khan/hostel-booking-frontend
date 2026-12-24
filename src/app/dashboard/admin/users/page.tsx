import { AdminUsersClient } from '@/components/dashboard/admin-users-client'
import { getAdminUsers } from '@/service/adminService'

export const dynamic = 'force-dynamic'

export default async function AdminUsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  const search = typeof sp.search === 'string' ? sp.search : ''
  const role = typeof sp.role === 'string' ? sp.role : 'all'
  const status = typeof sp.status === 'string' ? sp.status : 'all'
  const page = Number(sp.page) > 0 ? Number(sp.page) : 1

  const res = await getAdminUsers({
    search: search || undefined,
    role: role !== 'all' ? role : undefined,
    status: status !== 'all' ? status : undefined,
    page,
    limit: 10,
  })

  return (
    <AdminUsersClient
      users={res.data ?? []}
      meta={res.meta ?? { page, limit: 10, total: 0, totalPages: 1, hasPrevPage: false, hasNextPage: false }}
      initialSearch={search}
      initialRole={role}
      initialStatus={status}
    />
  )
}
