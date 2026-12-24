import { ManagerHostelsClient } from '@/components/dashboard/manager-hostels-client'
import { getAdminUsers } from '@/service/adminService'
import { getAdminHostels } from '@/service/hostelService'

export const dynamic = 'force-dynamic'

export default async function AdminHostelsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  const search = typeof sp.search === 'string' ? sp.search : undefined
  const city = typeof sp.city === 'string' && sp.city !== 'all' ? sp.city : undefined
  const gender = typeof sp.gender === 'string' && sp.gender !== 'all' ? sp.gender : undefined
  const isPublished =
    typeof sp.isPublished === 'string' && sp.isPublished !== 'all'
      ? sp.isPublished
      : undefined
  const dateFrom = typeof sp.dateFrom === 'string' ? sp.dateFrom : undefined
  const dateTo = typeof sp.dateTo === 'string' ? sp.dateTo : undefined
  const page = Number(sp.page) > 0 ? Number(sp.page) : 1

  const [res, managersRes] = await Promise.all([
    getAdminHostels({
      search,
      city,
      gender,
      isPublished,
      dateFrom,
      dateTo,
      page,
      limit: 9,
    }),
    getAdminUsers({ role: 'MANAGER', status: 'ACTIVE', limit: 50 }),
  ])

  return (
    <ManagerHostelsClient
      hostels={res.data ?? []}
      meta={res.meta ?? { page, limit: 9, total: 0, totalPages: 1, hasPrevPage: false, hasNextPage: false }}
      managers={managersRes.data ?? []}
      basePath="/dashboard/admin/hostels"
      eyebrow="Admin dashboard"
      title="All hostels"
      description="Manage every hostel across all managers — assign managers, edit details, upload cover photos, manage rooms & seats, and publish or remove listings."
    />
  )
}
