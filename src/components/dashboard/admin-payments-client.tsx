'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import {
  CreditCardIcon,
  DownloadIcon,
  RefreshCwIcon,
  RotateCcwIcon,
  WalletIcon,
} from 'lucide-react'
import { toast } from 'sonner'

import { PageHeader } from '@/components/dashboard/page-header'
import { StatCard } from '@/components/dashboard/stat-card'
import {
  DashboardPagination,
  DashboardTableToolbar,
} from '@/components/dashboard/table-controls'
import { StatusBadge } from '@/components/shared/status-badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Textarea } from '@/components/ui/textarea'
import { formatDateTime, formatTaka } from '@/lib/format'
import type { PaginationMeta } from '@/lib/types'
import {
  refundPayment,
  syncAdminPayment,
  type AdminPaymentsPayload,
} from '@/service/adminService'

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

export function AdminPaymentsClient({
  data,
  meta,
}: {
  data: AdminPaymentsPayload
  meta: PaginationMeta
}) {
  const router = useRouter()
  const [refundId, setRefundId] = React.useState<string | null>(null)
  const [reason, setReason] = React.useState('')
  const [saving, setSaving] = React.useState(false)
  const [syncingId, setSyncingId] = React.useState<string | null>(null)

  const handleSync = async (paymentId: string) => {
    setSyncingId(paymentId)
    const res = await syncAdminPayment(paymentId)
    setSyncingId(null)
    if (res.success) {
      toast.success(res.message || 'Payment synced with Stripe!')
      router.refresh()
    } else {
      toast.error(res.message || 'Failed to sync payment with Stripe.')
    }
  }

  const submitRefund = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!refundId) return
    setSaving(true)
    const res = await refundPayment(refundId, reason.trim() || 'Refund issued by admin.')
    setSaving(false)
    if (res.success) {
      toast.success('Refund issued via Stripe and booking cancelled.')
      setRefundId(null)
      setReason('')
      router.refresh()
    } else {
      toast.error(res.message || 'Could not issue refund.')
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Payments"
        description="Every Stripe Checkout record. Use Sync Stripe if a webhook was missed in local dev, or Refund to cancel and issue a Stripe refund."
      />

      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <StatCard label="Collected" value={formatTaka(data.summary.collected)} hint={`${data.summary.succeededCount} succeeded`} icon={WalletIcon} tone="success" />
        <StatCard label="Refunded" value={formatTaka(data.summary.refunded)} hint={`${data.summary.refundedCount} issued`} icon={RotateCcwIcon} tone="info" />
        <StatCard label="Payment records" value={data.summary.totalRecords} hint="All records" icon={CreditCardIcon} tone="primary" />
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
        {data.payments.length === 0 ? (
          <Empty className="py-14">
            <EmptyHeader>
              <EmptyMedia variant="icon"><CreditCardIcon /></EmptyMedia>
              <EmptyTitle className="font-display text-lg">No payments match</EmptyTitle>
              <EmptyDescription>Adjust your search, status, or date range filter.</EmptyDescription>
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
                  <TableHead className="pr-5 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.payments.map((p) => (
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
                      <div className="flex justify-end gap-1.5">
                        {p.status === 'PENDING' && p.stripeSessionId.startsWith('cs_') && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="rounded-lg"
                            disabled={syncingId === p.id}
                            onClick={() => handleSync(p.id)}
                          >
                            {syncingId === p.id ? <Spinner /> : <RefreshCwIcon data-icon="inline-start" />}
                            Sync Stripe
                          </Button>
                        )}
                        {p.invoice && (
                          <Button size="sm" variant="outline" className="rounded-lg" render={<a href={`/api/invoices/${p.invoice.id}/pdf`} />}>
                            <DownloadIcon data-icon="inline-start" /> PDF
                          </Button>
                        )}
                        {p.status === 'SUCCEEDED' && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => { setRefundId(p.id); setReason('') }}
                          >
                            <RotateCcwIcon data-icon="inline-start" /> Refund
                          </Button>
                        )}
                      </div>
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

      <Dialog open={!!refundId} onOpenChange={(o) => !saving && !o && setRefundId(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Refund this payment?</DialogTitle>
            <DialogDescription>Issues a Stripe refund, cancels the booking, and writes an audit log entry.</DialogDescription>
          </DialogHeader>
          <form onSubmit={submitRefund} className="flex flex-col gap-4">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="refund-reason">Reason</FieldLabel>
                <Textarea id="refund-reason" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Duplicate payment." className="rounded-xl" />
                <FieldDescription>Stored on the booking and emailed to the student.</FieldDescription>
              </Field>
            </FieldGroup>
            <DialogFooter>
              <Button type="button" variant="outline" disabled={saving} onClick={() => setRefundId(null)}>Keep payment</Button>
              <Button type="submit" variant="destructive" disabled={saving}>
                {saving ? <Spinner /> : null}
                Issue refund
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
