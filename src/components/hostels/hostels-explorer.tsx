'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import {
  Building2Icon,
  ChevronLeftIcon,
  ChevronRightIcon,
  SearchIcon,
  SlidersHorizontalIcon,
  XIcon,
} from 'lucide-react'

import { HostelCard } from '@/components/shared/hostel-card'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Pagination, PaginationContent, PaginationItem } from '@/components/ui/pagination'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { cityOptions } from '@/lib/format'
import type { Hostel, PaginationMeta } from '@/lib/types'
import { cn } from '@/lib/utils'

export type SortKey = 'newest' | 'rent_asc' | 'rent_desc' | 'rating'

const sortOptions: Array<{ value: SortKey; label: string }> = [
  { value: 'newest', label: 'Newest first' },
  { value: 'rent_asc', label: 'Lowest rent' },
  { value: 'rent_desc', label: 'Highest rent' },
  { value: 'rating', label: 'Top rated' },
]

const budgetOptions = [
  { value: 'any', label: 'Any budget' },
  { value: 'lt3000', label: 'Under ৳3,000' },
  { value: '3000-4500', label: '৳3,000 – ৳4,500' },
  { value: '4500-6000', label: '৳4,500 – ৳6,000' },
  { value: 'gt6000', label: '৳6,000 +' },
]

const citySelectItems = [
  { value: 'all', label: 'All cities' },
  ...cityOptions.map((city) => ({ value: city, label: city })),
]

export interface ExplorerInitialFilters {
  search?: string
  city?: string
  gender?: string
  budget?: string
  ac?: boolean
  sort?: SortKey
  page?: number
}

export function HostelsExplorer({
  initial,
  hostels,
  meta,
}: {
  initial: ExplorerInitialFilters
  hostels: Hostel[]
  meta: PaginationMeta
}) {
  const router = useRouter()

  const [search, setSearch] = React.useState(initial.search ?? '')
  const [city, setCity] = React.useState(initial.city ?? 'all')
  const [gender, setGender] = React.useState(initial.gender ?? 'ALL')
  const [budget, setBudget] = React.useState(initial.budget ?? 'any')
  const [acOnly, setAcOnly] = React.useState(Boolean(initial.ac))
  const [sort, setSort] = React.useState<SortKey>(initial.sort ?? 'newest')
  const [page, setPage] = React.useState(initial.page ?? 1)
  const [filtersOpen, setFiltersOpen] = React.useState(false)

  const activeFilterCount =
    (city !== 'all' ? 1 : 0) +
    (gender !== 'ALL' ? 1 : 0) +
    (budget !== 'any' ? 1 : 0) +
    (acOnly ? 1 : 0)

  const isFirstRender = React.useRef(true)
  React.useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    const params = new URLSearchParams()
    if (search.trim()) params.set('search', search.trim())
    if (city !== 'all') params.set('city', city)
    if (gender !== 'ALL') params.set('gender', gender)
    if (budget !== 'any') params.set('budget', budget)
    if (acOnly) params.set('ac', '1')
    if (sort !== 'newest') params.set('sort', sort)
    if (page > 1) params.set('page', String(page))
    const query = params.toString()
    const timer = window.setTimeout(() => {
      router.replace(query ? `/hostels?${query}` : '/hostels', { scroll: false })
    }, 280)
    return () => window.clearTimeout(timer)
  }, [router, search, city, gender, budget, acOnly, sort, page])

  const clearFilters = () => {
    setSearch('')
    setCity('all')
    setGender('ALL')
    setBudget('any')
    setAcOnly(false)
    setSort('newest')
    setPage(1)
  }

  const filterPanel = (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <label htmlFor="filter-search" className="text-sm font-medium">
          Search
        </label>
        <div className="relative">
          <SearchIcon
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <Input
            id="filter-search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setPage(1)
            }}
            placeholder="Name, area or city"
            className="h-10 rounded-xl bg-background pl-9"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">City</span>
        <Select
          items={citySelectItems}
          value={city}
          onValueChange={(value) => {
            setCity(value ?? 'all')
            setPage(1)
          }}
        >
          <SelectTrigger className="h-10 w-full rounded-xl bg-background">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {citySelectItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Hostel type</span>
        <ToggleGroup
          value={[gender]}
          onValueChange={(values) => {
            setGender(values[0] ?? 'ALL')
            setPage(1)
          }}
          className="w-full rounded-xl bg-muted p-1"
        >
          <ToggleGroupItem value="ALL" className="flex-1 rounded-lg text-sm">
            Any
          </ToggleGroupItem>
          <ToggleGroupItem value="MALE" className="flex-1 rounded-lg text-sm">
            Boys
          </ToggleGroupItem>
          <ToggleGroupItem value="FEMALE" className="flex-1 rounded-lg text-sm">
            Girls
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">Monthly budget</span>
        <Select
          items={budgetOptions}
          value={budget}
          onValueChange={(value) => {
            setBudget(value ?? 'any')
            setPage(1)
          }}
        >
          <SelectTrigger className="h-10 w-full rounded-xl bg-background">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {budgetOptions.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-3 py-2.5">
        <label htmlFor="filter-ac" className="flex cursor-pointer flex-col">
          <span className="text-sm font-medium">AC rooms only</span>
          <span className="text-xs text-muted-foreground">Show hostels with AC rooms</span>
        </label>
        <Switch
          id="filter-ac"
          checked={acOnly}
          onCheckedChange={(checked) => {
            setAcOnly(checked)
            setPage(1)
          }}
        />
      </div>

      {activeFilterCount > 0 && (
        <Button variant="ghost" size="sm" onClick={clearFilters} className="w-fit">
          <XIcon data-icon="inline-start" />
          Clear filters
        </Button>
      )}
    </div>
  )

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex max-w-2xl flex-col gap-2">
        <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">Browse hostels</p>
        <h1 className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Find a hostel that fits your budget and your class schedule.
        </h1>
        <p className="text-muted-foreground">
          Every listing is managed by a verified manager. Open a hostel to see each room and every
          seat before you apply.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[17rem_1fr]">
        <aside aria-label="Filters" className="lg:sticky lg:top-20 lg:self-start">
          <div className="rounded-2xl bg-card p-4 ring-1 ring-foreground/10 lg:p-5">
            <div className="flex items-center justify-between gap-2 lg:hidden">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setFiltersOpen((open) => !open)}
                aria-expanded={filtersOpen}
              >
                <SlidersHorizontalIcon data-icon="inline-start" />
                Filters
                {activeFilterCount > 0 && (
                  <span className="ml-1 grid size-5 place-items-center rounded-full bg-primary text-[0.7rem] font-semibold text-primary-foreground">
                    {activeFilterCount}
                  </span>
                )}
              </Button>
              <span className="text-sm text-muted-foreground">
                {meta.total} result{meta.total === 1 ? '' : 's'}
              </span>
            </div>
            <div className={cn('mt-4 lg:mt-0 lg:block', filtersOpen ? 'block' : 'hidden')}>
              {filterPanel}
            </div>
          </div>
        </aside>

        <section aria-label="Hostel results" className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground" aria-live="polite">
              Showing{' '}
              <span className="font-medium text-foreground">
                {meta.total === 0 ? 0 : (meta.page - 1) * meta.limit + 1}–
                {Math.min(meta.page * meta.limit, meta.total)}
              </span>{' '}
              of <span className="font-medium text-foreground">{meta.total}</span> hostels
            </p>
            <div className="flex items-center gap-2">
              <span className="text-sm text-muted-foreground">Sort by</span>
              <Select
                items={sortOptions}
                value={sort}
                onValueChange={(value) => {
                  setSort((value as SortKey) ?? 'newest')
                  setPage(1)
                }}
              >
                <SelectTrigger className="h-9 w-44 rounded-xl bg-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {sortOptions.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
          </div>

          {hostels.length > 0 ? (
            <div className="grid gap-5 sm:grid-cols-2">
              {hostels.map((hostel, index) => (
                <HostelCard key={hostel.id} hostel={hostel} priority={index < 2} />
              ))}
            </div>
          ) : (
            <Empty className="border border-dashed border-border bg-card/50 py-16">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Building2Icon />
                </EmptyMedia>
                <EmptyTitle className="font-display text-lg">No hostels match those filters</EmptyTitle>
                <EmptyDescription>
                  Try a different city or widen your budget. New seats are added every week.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Button variant="outline" onClick={clearFilters}>
                  Clear all filters
                </Button>
              </EmptyContent>
            </Empty>
          )}

          {meta.totalPages > 1 && (
            <Pagination className="pt-2">
              <PaginationContent>
                <PaginationItem>
                  <Button
                    variant="ghost"
                    disabled={meta.page <= 1}
                    onClick={() => setPage((value) => Math.max(1, value - 1))}
                  >
                    <ChevronLeftIcon data-icon="inline-start" />
                    Previous
                  </Button>
                </PaginationItem>
                {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((num) => (
                  <PaginationItem key={num}>
                    <Button
                      variant={num === meta.page ? 'outline' : 'ghost'}
                      size="icon"
                      aria-current={num === meta.page ? 'page' : undefined}
                      onClick={() => setPage(num)}
                    >
                      {num}
                    </Button>
                  </PaginationItem>
                ))}
                <PaginationItem>
                  <Button
                    variant="ghost"
                    disabled={meta.page >= meta.totalPages}
                    onClick={() => setPage((value) => Math.min(meta.totalPages, value + 1))}
                  >
                    Next
                    <ChevronRightIcon data-icon="inline-end" />
                  </Button>
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          )}
        </section>
      </div>
    </div>
  )
}
