import * as React from 'react'
import { ScrollTextIcon } from 'lucide-react'

import { PageHeader } from '@/components/dashboard/page-header'
import {
  DashboardPagination,
  DashboardTableToolbar,
} from '@/components/dashboard/table-controls'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { formatDateTime, timeAgo } from '@/lib/format'
import { getAdminAuditLogs } from '@/service/adminService'

export const dynamic = 'force-dynamic'

const auditFilters = [
  {
    paramKey: 'action',
    label: 'Filter by action',
    options: [
      { value: 'all', label: 'All actions' },
      { value: 'ROLE_CHANGED', label: 'Role changed' },
      { value: 'USER_BLOCKED', label: 'User blocked' },
      { value: 'USER_UNBLOCKED', label: 'User unblocked' },
      { value: 'PAYMENT_SYNCED', label: 'Payment synced' },
      { value: 'REFUND_ISSUED', label: 'Refund issued' },
      { value: 'BOOKING_CANCELLED', label: 'Booking cancelled' },
      { value: 'HOSTEL_PUBLISHED', label: 'Hostel published' },
      { value: 'HOSTEL_UNPUBLISHED', label: 'Hostel unpublished' },
      { value: 'HOSTEL_DELETED', label: 'Hostel deleted' },
    ],
    className: 'h-9 w-48 rounded-xl bg-card',
  },
]

export default async function AdminAuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  const search = typeof sp.search === 'string' ? sp.search : undefined
  const action = typeof sp.action === 'string' && sp.action !== 'all' ? sp.action : undefined
  const dateFrom = typeof sp.dateFrom === 'string' ? sp.dateFrom : undefined
  const dateTo = typeof sp.dateTo === 'string' ? sp.dateTo : undefined
  const page = Number(sp.page) > 0 ? Number(sp.page) : 1

  const res = await getAdminAuditLogs({
    search,
    action,
    dateFrom,
    dateTo,
    page,
    limit: 15,
  })
  const logs = res.data ?? []
  const meta = res.meta ?? {
    page,
    limit: 15,
    total: 0,
    totalPages: 1,
    hasPrevPage: false,
    hasNextPage: false,
  }

  return (
    <>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Audit log"
        description="Every sensitive admin and manager action — role changes, blocks, payment syncs, refunds, publications, and cancellations."
      />

      <React.Suspense fallback={null}>
        <DashboardTableToolbar
          searchPlaceholder="Actor, action, target ID…"
          filters={auditFilters}
          totalCount={meta.total}
          itemLabel={meta.total === 1 ? 'entry' : 'entries'}
        />
      </React.Suspense>

      <div className="rounded-2xl bg-card ring-1 ring-foreground/10">
        {logs.length === 0 ? (
          <Empty className="py-14">
            <EmptyHeader>
              <EmptyMedia variant="icon"><ScrollTextIcon /></EmptyMedia>
              <EmptyTitle className="font-display text-lg">No audit entries match</EmptyTitle>
              <EmptyDescription>Try another action, search query, or date range.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <ol className="divide-y divide-border/70">
            {logs.map((log) => (
              <li key={log.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between sm:px-5">
                <div className="min-w-0 flex-1">
                  <p className="text-sm">
                    <span className="font-semibold">{log.actor?.fullName ?? 'System'}</span>{' '}
                    <span className="text-muted-foreground">{log.action.toLowerCase().replaceAll('_', ' ')}</span>{' '}
                    <span className="font-medium">
                      {typeof log.metadata?.name === 'string' ? log.metadata.name : log.targetId}
                    </span>
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-[0.68rem] text-muted-foreground">
                      {log.action}
                    </span>
                    <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-[0.68rem] text-muted-foreground">
                      {log.targetType}:{log.targetId.slice(0, 12)}
                    </span>
                    {log.metadata &&
                      Object.entries(log.metadata)
                        .filter(([k]) => k !== 'name')
                        .map(([k, v]) => (
                          <span key={k} className="rounded-md bg-secondary px-2 py-0.5 text-[0.68rem] text-secondary-foreground">
                            {k}: {String(v)}
                          </span>
                        ))}
                  </div>
                </div>
                <div className="shrink-0 text-left sm:text-right">
                  <p className="text-xs font-medium whitespace-nowrap">{formatDateTime(log.createdAt)}</p>
                  <p className="text-xs text-muted-foreground">{timeAgo(log.createdAt)}</p>
                </div>
              </li>
            ))}
          </ol>
        )}

        <React.Suspense fallback={null}>
          <DashboardPagination meta={meta} />
        </React.Suspense>
      </div>
    </>
  )
}
