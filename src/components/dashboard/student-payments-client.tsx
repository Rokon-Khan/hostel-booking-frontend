'use client'

import * as React from 'react'
import { CreditCardIcon, DownloadIcon, MailIcon, ReceiptTextIcon, RotateCcwIcon, WalletIcon } from 'lucide-react'
import { toast } from 'sonner'

import { PageHeader } from '@/components/dashboard/page-header'
import { StatCard } from '@/components/dashboard/stat-card'
import {
  DashboardPagination,
  DashboardTableToolbar,
} from '@/components/dashboard/table-controls'
import { ButtonLink } from '@/components/shared/button-link'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDateTime, formatTaka } from '@/lib/format'
import type { PaginationMeta } from '@/lib/types'
import { resendInvoiceEmail, type StudentPaymentsPayload } from '@/service/paymentService'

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

export function StudentPaymentsClient({
  data,
  meta,
}: {
  data: StudentPaymentsPayload
  meta: PaginationMeta
}) {
  const { payments, summary } = data

  const handleResend = async (invoiceId: string) => {
    const res = await resendInvoiceEmail(invoiceId)
    if (res.success) {
      toast.success('Invoice email queued! Check your inbox shortly.')
    } else {
      toast.error(res.message || 'Could not queue invoice email.')
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Student dashboard"
        title="Payments"
        description="Every Stripe checkout attempt, official invoice PDF downloads, and refunds."
      />

      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <StatCard label="Total paid" value={formatTaka(summary.totalPaid)} hint={`${summary.succeededCount} successful`} icon={WalletIcon} tone="success" />
        <StatCard label="Checkout attempts" value={summary.totalAttempts} hint="Matching current filters" icon={CreditCardIcon} tone="primary" />
        <StatCard label="Refunded" value={formatTaka(summary.totalRefunded)} hint={`${summary.refundedCount} refunded`} icon={RotateCcwIcon} tone="info" />
      </div>

      <React.Suspense fallback={null}>
        <DashboardTableToolbar
          searchPlaceholder="Hostel, session ID or invoice #…"
          filters={paymentFilters}
          totalCount={meta.total}
          itemLabel={meta.total === 1 ? 'payment' : 'payments'}
        />
      </React.Suspense>

      <div className="rounded-2xl bg-card ring-1 ring-foreground/10">
        {payments.length === 0 ? (
          <Empty className="py-16">
            <EmptyHeader>
              <EmptyMedia variant="icon"><ReceiptTextIcon /></EmptyMedia>
              <EmptyTitle className="font-display text-lg">No payments match</EmptyTitle>
              <EmptyDescription>Try clearing filters or pay for an approved booking.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <ButtonLink variant="outline" href="/dashboard/student/bookings">Go to my bookings</ButtonLink>
            </EmptyContent>
          </Empty>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">Hostel &amp; seat</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="pr-5 text-right">Invoice</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.map((p) => {
                  const hostel = p.booking?.seat?.room?.hostel
                  const room = p.booking?.seat?.room
                  const seat = p.booking?.seat
                  return (
                    <TableRow key={p.id}>
                      <TableCell className="pl-5">
                        <p className="font-medium">{hostel?.name ?? 'Booking'}</p>
                        <p className="text-xs text-muted-foreground">
                          Room {room?.roomNumber ?? '—'} · Seat {seat?.label ?? '—'}
                        </p>
                      </TableCell>
                      <TableCell className="font-medium whitespace-nowrap">{formatTaka(p.amount)}</TableCell>
                      <TableCell><StatusBadge status={p.status} kind="payment" /></TableCell>
                      <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                        {formatDateTime(p.refundedAt ?? p.paidAt ?? p.createdAt)}
                      </TableCell>
                      <TableCell className="pr-5 text-right">
                        {p.invoice ? (
                          <div className="flex justify-end gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              className="rounded-lg"
                              render={<a href={`/api/invoices/${p.invoice.id}/pdf`} />}
                            >
                              <DownloadIcon data-icon="inline-start" /> PDF
                            </Button>
                            <Button
                              size="icon-sm"
                              variant="ghost"
                              title="Email invoice again"
                              onClick={() => handleResend(p.invoice!.id)}
                            >
                              <MailIcon />
                            </Button>
                          </div>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  )
                })}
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
