'use server'

import { createData, readData, updateData } from './api'
import type { AuditLog, Booking, Payment, Role, User } from '@/lib/types'

export interface AdminPaymentsPayload {
  payments: Payment[]
  summary: {
    collected: number
    succeededCount: number
    refunded: number
    refundedCount: number
    totalRecords: number
  }
}

export async function getAdminUsers(params: {
  search?: string
  role?: string
  status?: string
  dateFrom?: string
  dateTo?: string
  page?: number
  limit?: number
} = {}) {
  return readData<User[]>('/admin/users', { ...params })
}

export async function changeUserRole(userId: string, role: Role) {
  return updateData<User>(
    'PATCH',
    `/admin/users/${userId}/role`,
    { role },
    '/dashboard/admin/users',
  )
}

export async function changeUserStatus(
  userId: string,
  status: 'ACTIVE' | 'BLOCKED' | 'INACTIVE',
  reason?: string,
) {
  return updateData<User>(
    'PATCH',
    `/admin/users/${userId}/status`,
    { status, reason },
    '/dashboard/admin/users',
  )
}

export async function getAdminBookings(params: {
  status?: string
  search?: string
  dateFrom?: string
  dateTo?: string
  page?: number
  limit?: number
} = {}) {
  return readData<Booking[]>('/admin/bookings', { ...params })
}

export async function getAdminPayments(params: {
  search?: string
  status?: string
  dateFrom?: string
  dateTo?: string
  page?: number
  limit?: number
} = {}) {
  return readData<AdminPaymentsPayload>('/admin/payments', { ...params })
}

export async function syncAdminPayment(paymentId: string) {
  return createData<{
    payment: Payment
    stripeStatus: string
    stripePaymentStatus: string
    invoiceQueued: boolean
  }>(`/admin/payments/${paymentId}/sync`, {}, '/dashboard/admin/payments')
}

export async function refundPayment(paymentId: string, reason?: string) {
  return createData<Payment>(
    `/admin/payments/${paymentId}/refund`,
    { reason },
    '/dashboard/admin/payments',
  )
}

export async function getAdminAuditLogs(params: {
  action?: string
  search?: string
  dateFrom?: string
  dateTo?: string
  page?: number
  limit?: number
} = {}) {
  return readData<AuditLog[]>('/admin/audit-logs', { ...params })
}
