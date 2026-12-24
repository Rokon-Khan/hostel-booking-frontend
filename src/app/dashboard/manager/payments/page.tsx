import * as React from 'react'
import { CreditCardIcon, DownloadIcon, ReceiptTextIcon, RotateCcwIcon, WalletIcon } from 'lucide-react'

import { PageHeader } from '@/components/dashboard/page-header'
import { StatCard } from '@/components/dashboard/stat-card'
import {
  DashboardPagination,
  DashboardTableToolbar,
} from '@/components/dashboard/table-controls'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDateTime, formatTaka } from '@/lib/format'
import { getManagerPayments } from '@/service/paymentService'

export const dynamic = 'force-dynamic'

const paymentFilters = [
  {
    paramKey: 'status',
    label: 'Filter by status',
    options: [
      { value: 'all', label: 'Any status' },
      { value: 'PENDING', label: 'Pending' },
      { value: 'SUCCEEDED', label: 'Succeeded' },
      { value: 'EXPIRED', label: 'Expired' },
      { value: 'FAILED', label: 'Failed' },
      { value: 'REFUNDED', label: 'Refunded' },
    ],
  },
]

export default async function ManagerPaymentsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>
}) {
  const sp = await searchParams
  const search = typeof sp.search === 'string' ? sp.search : undefined
  const status = typeof sp.status === 'string' && sp.status !== 'all' ? sp.status : undefined
  const dateFrom = typeof sp.dateFrom === 'string' ? sp.dateFrom : undefined
  const dateTo = typeof sp.dateTo === 'string' ? sp.dateTo : undefined
  const page = Number(sp.page) > 0 ? Number(sp.page) : 1

  const res = await getManagerPayments({
    search,
    status,
    dateFrom,
    dateTo,
    page,
    limit: 10,
  })
  const payments = res.data?.payments ?? []
  const summary = res.data?.summary ?? {
    collected: 0,
    succeededCount: 0,
    refunded: 0,
    refundedCount: 0,
    pendingCount: 0,
  }
  const meta = res.meta ?? {
    page,
    limit: 10,
    total: 0,
    totalPages: 1,
    hasPrevPage: false,
    hasNextPage: false,
  }

  return (
    <>
      <PageHeader
        eyebrow="Manager dashboard"
        title="Payments"
        description="Confirmed strictly by the Stripe webhook."
      />

      <div className="mb-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Collected" value={formatTaka(summary.collected)} hint={`${summary.succeededCount} succeeded`} icon={WalletIcon} tone="success" />
        <StatCard label="Open checkouts" value={summary.pendingCount} hint="Waiting for webhook" icon={CreditCardIcon} tone={summary.pendingCount ? 'saffron' : 'primary'} />
        <StatCard label="Refunded" value={formatTaka(summary.refunded)} hint={`${summary.refundedCount} issued`} icon={RotateCcwIcon} tone="info" />
        <StatCard label="Matching records" value={meta.total} hint="Current filters" icon={ReceiptTextIcon} tone="primary" />
      </div>

      <React.Suspense fallback={null}>
        <DashboardTableToolbar
          searchPlaceholder="Student, hostel, session ID or invoice #…"
          filters={paymentFilters}
          totalCount={meta.total}
          itemLabel={meta.total === 1 ? 'payment' : 'payments'}
        />
      </React.Suspense>

      <div className="rounded-2xl bg-card ring-1 ring-foreground/10">
        {payments.length === 0 ? (
          <Empty className="py-14">
            <EmptyHeader>
              <EmptyMedia variant="icon"><ReceiptTextIcon /></EmptyMedia>
              <EmptyTitle className="font-display text-lg">No payments match</EmptyTitle>
              <EmptyDescription>Try clearing filters or picking a wider date range.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Student</TableHead>
                  <TableHead>Hostel &amp; seat</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="pr-5 text-right">Invoice</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell className="pl-5">
                      <p className="font-medium">{p.booking?.student?.fullName ?? 'Student'}</p>
                      <p className="text-xs text-muted-foreground">{p.booking?.student?.email}</p>
                    </TableCell>
                    <TableCell>
                      <p className="font-medium">{p.booking?.seat?.room?.hostel?.name ?? '—'}</p>
                      <p className="text-xs text-muted-foreground">
                        Room {p.booking?.seat?.room?.roomNumber} · Seat {p.booking?.seat?.label}
                      </p>
                    </TableCell>
                    <TableCell className="text-right font-medium whitespace-nowrap">{formatTaka(p.amount)}</TableCell>
                    <TableCell><StatusBadge status={p.status} kind="payment" /></TableCell>
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      {formatDateTime(p.refundedAt ?? p.paidAt ?? p.createdAt)}
                    </TableCell>
                    <TableCell className="pr-5 text-right">
                      {p.invoice ? (
                        <Button size="sm" variant="outline" className="rounded-lg" render={<a href={`/api/invoices/${p.invoice.id}/pdf`} />}>
                          <DownloadIcon data-icon="inline-start" /> PDF
                        </Button>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        <React.Suspense fallback={null}>
          <DashboardPagination meta={meta} />
        </React.Suspense>
      </div>
    </>
  )
}
