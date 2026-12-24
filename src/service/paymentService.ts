'use server'

import { createData, readData } from './api'
import type { Payment } from '@/lib/types'

export interface CheckoutSessionResult {
  sessionId: string
  url: string
  paymentId: string
  reused: boolean
}

export interface PaymentListParams {
  search?: string
  status?: string
  dateFrom?: string
  dateTo?: string
  page?: number
  limit?: number
}

export interface StudentPaymentsPayload {
  payments: Payment[]
  summary: {
    totalPaid: number
    succeededCount: number
    totalRefunded: number
    refundedCount: number
    totalAttempts: number
  }
}

export interface ManagerPaymentsPayload {
  payments: Payment[]
  summary: {
    collected: number
    succeededCount: number
    refunded: number
    refundedCount: number
    pendingCount: number
  }
}

export async function createCheckoutSession(bookingId: string) {
  return createData<CheckoutSessionResult>('/payments/checkout-session', { bookingId })
}

export async function getPaymentSessionStatus(sessionId: string) {
  return readData<Payment>(`/payments/session/${encodeURIComponent(sessionId)}`)
}

export async function getMyPayments(params: PaymentListParams = {}) {
  return readData<StudentPaymentsPayload>('/payments/me', { ...params })
}

export async function getManagerPayments(params: PaymentListParams = {}) {
  return readData<ManagerPaymentsPayload>('/manager/payments', { ...params })
}

export async function resendInvoiceEmail(invoiceId: string) {
  return createData<{ queued: boolean; invoiceNumber: string }>(
    `/invoices/${invoiceId}/resend`,
    {},
  )
}
