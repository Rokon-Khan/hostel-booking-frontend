import type { Metadata } from 'next'

import { HostelsExplorer, type ExplorerInitialFilters } from '@/components/hostels/hostels-explorer'
import { SiteFooter } from '@/components/site/site-footer'
import { SiteHeader } from '@/components/site/site-header'

export const metadata: Metadata = {
  title: 'Browse hostels',
  description:
    'Search verified student hostels in Jashore, Khulna and Dhaka. Filter by city, budget and AC rooms, then pick your seat.',
}

type SearchParams = Record<string, string | string[] | undefined>

function readParam(params: SearchParams, key: string): string | undefined {
  const value = params[key]
  return Array.isArray(value) ? value[0] : value
}

const sortValues = ['newest', 'rent_asc', 'rent_desc', 'rating'] as const

export default async function HostelsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const sortParam = readParam(params, 'sort')
  const pageParam = Number(readParam(params, 'page'))

  const initial: ExplorerInitialFilters = {
    search: readParam(params, 'search') ?? '',
    city: readParam(params, 'city') ?? 'all',
    gender: readParam(params, 'gender') ?? 'ALL',
    budget: readParam(params, 'budget') ?? 'any',
    ac: readParam(params, 'ac') === '1',
    sort: sortValues.includes(sortParam as (typeof sortValues)[number])
      ? (sortParam as (typeof sortValues)[number])
      : 'newest',
    page: Number.isFinite(pageParam) && pageParam > 0 ? Math.floor(pageParam) : 1,
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main id="main" className="flex-1">
        <HostelsExplorer initial={initial} />
      </main>
      <SiteFooter />
    </div>
  )
}
