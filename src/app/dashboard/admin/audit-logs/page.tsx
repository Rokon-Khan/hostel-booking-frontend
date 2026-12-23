'use client'

import * as React from 'react'
import {
  BanIcon,
  Building2Icon,
  CalendarXIcon,
  CircleCheckIcon,
  RotateCcwIcon,
  ScrollTextIcon,
  SearchIcon,
  UserCogIcon,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

import { PageHeader } from '@/components/dashboard/page-header'
import { useAppStore } from '@/components/providers/app-store'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { formatDateTime, timeAgo } from '@/lib/format'
import { findUser } from '@/lib/selectors'

const actionMeta: Record<string, { icon: LucideIcon; verb: string; tone: string }> = {
  USER_BLOCKED: { icon: BanIcon, verb: 'blocked', tone: 'bg-destructive/12 text-destructive' },
  USER_UNBLOCKED: { icon: CircleCheckIcon, verb: 'unblocked', tone: 'bg-success/12 text-success' },
  ROLE_CHANGED: { icon: UserCogIcon, verb: 'changed the role of', tone: 'bg-info/12 text-info' },
  REFUND_ISSUED: { icon: RotateCcwIcon, verb: 'issued a refund on', tone: 'bg-warning/18 text-foreground' },
  BOOKING_CANCELLED: { icon: CalendarXIcon, verb: 'cancelled booking', tone: 'bg-muted text-foreground' },
  HOSTEL_PUBLISHED: { icon: Building2Icon, verb: 'published hostel', tone: 'bg-primary/10 text-primary' },
}

export default function AdminAuditLogsPage() {
  const { state } = useAppStore()
  const [actionFilter, setActionFilter] = React.useState('all')
  const [query, setQuery] = React.useState('')

  const actions = Array.from(new Set(state.auditLogs.map((log) => log.action)))
  const actionItems = [
    { value: 'all', label: 'All actions' },
    ...actions.map((action) => ({ value: action, label: action.replaceAll('_', ' ').toLowerCase() })),
  ]

  const needle = query.trim().toLowerCase()
  const logs = [...state.auditLogs]
    .filter((log) => actionFilter === 'all' || log.action === actionFilter)
    .filter((log) => {
      if (!needle) return true
      const actor = findUser(state, log.actorId)
      const metadata = log.metadata ? JSON.stringify(log.metadata) : ''
      return [log.action, actor?.name ?? '', log.targetId, metadata].join(' ').toLowerCase().includes(needle)
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  return (
    <>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Audit log"
        description="Every sensitive admin action — role changes, blocks, refunds and cancellations — recorded with the actor, target and metadata."
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <SearchIcon
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <label htmlFor="audit-search" className="sr-only">
            Search audit log
          </label>
          <Input
            id="audit-search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Actor, target or action…"
            className="h-9 rounded-xl bg-card pl-9"
          />
        </div>
        <Select items={actionItems} value={actionFilter} onValueChange={(value) => setActionFilter(value ?? 'all')}>
          <SelectTrigger className="h-9 w-48 rounded-xl bg-card" aria-label="Filter by action">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {actionItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <p className="ml-auto text-sm text-muted-foreground" aria-live="polite">
          {logs.length} entr{logs.length === 1 ? 'y' : 'ies'}
        </p>
      </div>

      <div className="mt-4 rounded-2xl bg-card ring-1 ring-foreground/10">
        {logs.length === 0 ? (
          <Empty className="py-14">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <ScrollTextIcon />
              </EmptyMedia>
              <EmptyTitle className="font-display text-lg">No matching activity</EmptyTitle>
              <EmptyDescription>
                Try another action type or clear the search. New admin actions will appear here.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ol className="divide-y divide-border/70">
            {logs.map((log) => {
              const meta = actionMeta[log.action] ?? {
                icon: ScrollTextIcon,
                verb: log.action.toLowerCase(),
                tone: 'bg-muted text-foreground',
              }
              const Icon = meta.icon
              const actor = findUser(state, log.actorId)
              const metadata = log.metadata ?? {}
              const metadataName = typeof metadata.name === 'string' ? metadata.name : undefined
              const targetUser = log.targetType === 'User' ? findUser(state, log.targetId) : undefined
              const targetLabel = targetUser?.name ?? metadataName ?? log.targetId

              return (
                <li key={log.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:gap-4 sm:px-5">
                  <span
                    className={`grid size-9 shrink-0 place-items-center rounded-xl ${meta.tone}`}
                  >
                    <Icon className="size-4.5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm/relaxed">
                      <span className="font-semibold">{actor?.name ?? 'System'}</span>{' '}
                      <span className="text-muted-foreground">{meta.verb}</span>{' '}
                      <span className="font-medium">{targetLabel}</span>
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-[0.68rem] text-muted-foreground">
                        {log.action}
                      </span>
                      <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-[0.68rem] text-muted-foreground">
                        {log.targetType}:{log.targetId}
                      </span>
                      {Object.entries(metadata)
                        .filter(([key]) => key !== 'name')
                        .map(([key, value]) => (
                          <span
                            key={key}
                            className="rounded-md bg-secondary px-2 py-0.5 text-[0.68rem] text-secondary-foreground"
                          >
                            {key}: {String(value)}
                          </span>
                        ))}
                    </div>
                  </div>
                  <div className="shrink-0 text-left sm:text-right">
                    <p suppressHydrationWarning className="text-xs font-medium whitespace-nowrap">
                      {formatDateTime(log.createdAt)}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">{timeAgo(log.createdAt)}</p>
                  </div>
                </li>
              )
            })}
          </ol>
        )}
      </div>
    </>
  )
}
