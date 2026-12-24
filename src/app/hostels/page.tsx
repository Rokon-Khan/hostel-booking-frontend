import type { Metadata } from 'next'

import { HostelsExplorer, type ExplorerInitialFilters, type SortKey } from '@/components/hostels/hostels-explorer'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'
import { getPublicHostels } from '@/service/hostelService'

export const metadata: Metadata = {
  title: 'Browse hostels',
  description:
    'Search verified student hostels in Jashore, Khulna and Dhaka. Filter by city, budget and AC rooms, then pick your seat.',
}

export const dynamic = 'force-dynamic'

type SearchParams = Record<string, string | string[] | undefined>

function readParam(params: SearchParams, key: string): string | undefined {
  const value = params[key]
  return Array.isArray(value) ? value[0] : value
}

const sortValues: SortKey[] = ['newest', 'rent_asc', 'rent_desc', 'rating']

function budgetRange(budget: string | undefined): { minRent?: number; maxRent?: number } {
  switch (budget) {
    case 'lt3000':
      return { maxRent: 299999 }
    case '3000-4500':
      return { minRent: 300000, maxRent: 450000 }
    case '4500-6000':
      return { minRent: 450000, maxRent: 600000 }
    case 'gt6000':
      return { minRent: 600000 }
    default:
      return {}
  }
}

export default async function HostelsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const sortParam = readParam(params, 'sort') as SortKey | undefined
  const pageParam = Number(readParam(params, 'page'))
  const budget = readParam(params, 'budget') ?? 'any'
  const gender = readParam(params, 'gender') ?? 'ALL'
  const city = readParam(params, 'city') ?? 'all'
  const ac = readParam(params, 'ac') === '1'
  const search = readParam(params, 'search') ?? ''
  const sort: SortKey = sortParam && sortValues.includes(sortParam) ? sortParam : 'newest'
  const page = Number.isFinite(pageParam) && pageParam > 0 ? Math.floor(pageParam) : 1

  const initial: ExplorerInitialFilters = {
    search,
    city,
    gender,
    budget,
    ac,
    sort,
    page,
  }

  const res = await getPublicHostels({
    search: search || undefined,
    city: city && city !== 'all' ? city : undefined,
    gender: gender && gender !== 'ALL' ? gender : undefined,
    isAc: ac ? true : undefined,
    ...budgetRange(budget),
    sort,
    page,
    limit: 6,
  })

  const hostels = res.data ?? []
  const meta = res.meta ?? {
    page,
    limit: 6,
    total: 0,
    totalPages: 1,
    hasPrevPage: false,
    hasNextPage: false,
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main id="main" className="flex-1">
        <HostelsExplorer initial={initial} hostels={hostels} meta={meta} />
      </main>
      <SiteFooter />
    </div>
  )
}
