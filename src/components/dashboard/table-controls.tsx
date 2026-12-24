'use client'

import * as React from 'react'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  SearchIcon,
  XIcon,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { PaginationMeta } from '@/lib/types'

export interface FilterSelectOption {
  value: string
  label: string
}

export interface TableFilterConfig {
  paramKey: string
  label: string
  defaultValue?: string
  options: FilterSelectOption[]
  className?: string
}

export function DashboardTableToolbar({
  searchPlaceholder = 'Search…',
  searchParamKey = 'search',
  filters = [],
  showDateFilter = true,
  totalCount,
  itemLabel = 'records',
}: {
  searchPlaceholder?: string
  searchParamKey?: string
  filters?: TableFilterConfig[]
  showDateFilter?: boolean
  totalCount?: number
  itemLabel?: string
}) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  const [search, setSearch] = React.useState(searchParams.get(searchParamKey) ?? '')
  const [dateFrom, setDateFrom] = React.useState(searchParams.get('dateFrom') ?? '')
  const [dateTo, setDateTo] = React.useState(searchParams.get('dateTo') ?? '')

  // Sync local input when URL changes externally (e.g. Clear button)
  React.useEffect(() => {
    setSearch(searchParams.get(searchParamKey) ?? '')
    setDateFrom(searchParams.get('dateFrom') ?? '')
    setDateTo(searchParams.get('dateTo') ?? '')
  }, [searchParams, searchParamKey])

  const updateParams = React.useCallback(
    (updates: Record<string, string | null>, resetPage = true) => {
      const next = new URLSearchParams(searchParams.toString())
      for (const [k, v] of Object.entries(updates)) {
        if (!v || v === 'all') next.delete(k)
        else next.set(k, v)
      }
      if (resetPage) next.delete('page')
      const qs = next.toString()
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
    },
    [pathname, router, searchParams],
  )

  const isFirstSearch = React.useRef(true)
  React.useEffect(() => {
    if (isFirstSearch.current) {
      isFirstSearch.current = false
      return
    }
    const current = searchParams.get(searchParamKey) ?? ''
    if (search.trim() === current) return
    const timer = window.setTimeout(() => {
      updateParams({ [searchParamKey]: search.trim() || null })
    }, 300)
    return () => window.clearTimeout(timer)
  }, [search, searchParamKey, searchParams, updateParams])

  const hasActiveFilters =
    Boolean(searchParams.get(searchParamKey)) ||
    Boolean(searchParams.get('dateFrom')) ||
    Boolean(searchParams.get('dateTo')) ||
    filters.some((f) => {
      const v = searchParams.get(f.paramKey)
      return v && v !== (f.defaultValue ?? 'all')
    })

  const clearAll = () => {
    setSearch('')
    setDateFrom('')
    setDateTo('')
    router.replace(pathname, { scroll: false })
  }

  return (
    <div className="mb-4 flex flex-wrap items-center gap-2.5">
      <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
        <SearchIcon
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={searchPlaceholder}
          className="h-9 rounded-xl bg-card pl-9"
        />
      </div>

      {filters.map((f) => {
        const current = searchParams.get(f.paramKey) ?? f.defaultValue ?? 'all'
        return (
          <Select
            key={f.paramKey}
            items={f.options}
            value={current}
            onValueChange={(val) =>
              updateParams({
                [f.paramKey]: val && val !== (f.defaultValue ?? 'all') ? val : null,
              })
            }
          >
            <SelectTrigger
              aria-label={f.label}
              className={f.className ?? 'h-9 w-40 rounded-xl bg-card'}
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                {f.options.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        )
      })}

      {showDateFilter && (
        <div className="flex flex-wrap items-center gap-1.5">
          <Input
            type="date"
            aria-label="From date"
            value={dateFrom}
            max={dateTo || undefined}
            onChange={(e) => {
              const v = e.target.value
              setDateFrom(v)
              updateParams({ dateFrom: v || null })
            }}
            className="h-9 w-[142px] rounded-xl bg-card text-xs"
          />
          <span className="text-xs text-muted-foreground">to</span>
          <Input
            type="date"
            aria-label="To date"
            value={dateTo}
            min={dateFrom || undefined}
            onChange={(e) => {
              const v = e.target.value
              setDateTo(v)
              updateParams({ dateTo: v || null })
            }}
            className="h-9 w-[142px] rounded-xl bg-card text-xs"
          />
        </div>
      )}

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={clearAll} className="h-9 rounded-xl px-2.5 text-xs">
          <XIcon data-icon="inline-start" />
          Clear
        </Button>
      )}

      {totalCount !== undefined && (
        <p className="ml-auto text-sm text-muted-foreground whitespace-nowrap" aria-live="polite">
          {totalCount} {itemLabel}
        </p>
      )}
    </div>
  )
}

export function DashboardPagination({ meta }: { meta: PaginationMeta }) {
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()

  if (meta.total === 0) return null

  const goToPage = (page: number) => {
    const next = new URLSearchParams(searchParams.toString())
    if (page <= 1) next.delete('page')
    else next.set('page', String(page))
    const qs = next.toString()
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false })
  }

  const start = (meta.page - 1) * meta.limit + 1
  const end = Math.min(meta.page * meta.limit, meta.total)

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 px-5 py-3">
      <p className="text-xs text-muted-foreground">
        Showing {start}–{end} of {meta.total}
      </p>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Previous page"
          disabled={!meta.hasPrevPage}
          onClick={() => goToPage(Math.max(1, meta.page - 1))}
        >
          <ChevronLeftIcon />
        </Button>
        <span className="px-2 text-sm tabular-nums">
          {meta.page} / {meta.totalPages}
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="Next page"
          disabled={!meta.hasNextPage}
          onClick={() => goToPage(Math.min(meta.totalPages, meta.page + 1))}
        >
          <ChevronRightIcon />
        </Button>
      </div>
    </div>
  )
}
