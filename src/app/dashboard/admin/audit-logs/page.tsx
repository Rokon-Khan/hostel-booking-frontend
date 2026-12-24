import { ScrollTextIcon } from 'lucide-react'

import { PageHeader } from '@/components/dashboard/page-header'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { formatDateTime, timeAgo } from '@/lib/format'
import { getAdminAuditLogs } from '@/service/adminService'

export const dynamic = 'force-dynamic'

export default async function AdminAuditLogsPage() {
  const res = await getAdminAuditLogs({ limit: 50 })
  const logs = res.data ?? []

  return (
    <>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Audit log"
        description="Every sensitive admin and manager action — role changes, blocks, refunds, publications, and cancellations."
      />

      <div className="rounded-2xl bg-card ring-1 ring-foreground/10">
        {logs.length === 0 ? (
          <Empty className="py-14">
            <EmptyHeader>
              <EmptyMedia variant="icon"><ScrollTextIcon /></EmptyMedia>
              <EmptyTitle className="font-display text-lg">No audit entries yet</EmptyTitle>
              <EmptyDescription>Sensitive actions will appear here automatically.</EmptyDescription>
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
      </div>
    </>
  )
}
