'use server'

import { createData, deleteData, readData, updateData } from './api'
import type { Booking } from '@/lib/types'

export interface BookingListParams {
  status?: string
  search?: string
  dateFrom?: string
  dateTo?: string
  page?: number
  limit?: number
}

export async function createBooking(payload: {
  seatId: string
  startDate: string
  months: number
  note?: string
}) {
  return createData<Booking>('/bookings', payload, '/dashboard/student/bookings')
}

export async function getMyBookings(params: BookingListParams = {}) {
  return readData<Booking[]>('/bookings/me', { ...params })
}

export async function getBookingById(id: string) {
  return readData<Booking>(`/bookings/${id}`)
}

export async function updatePendingBooking(
  id: string,
  payload: { startDate?: string; months?: number; note?: string },
) {
  return updateData<Booking>('PATCH', `/bookings/${id}`, payload, '/dashboard/student/bookings')
}

export async function cancelBooking(id: string, reason?: string) {
  return updateData<Booking>(
    'PATCH',
    `/bookings/${id}/cancel`,
    reason ? { reason } : {},
    '/dashboard/student/bookings',
  )
}

export async function deleteBooking(id: string) {
  return deleteData<null>(`/bookings/${id}`, '/dashboard/student/bookings')
}

export async function getManagerBookings(params: BookingListParams = {}) {
  return readData<Booking[]>('/manager/bookings', { ...params })
}

export async function approveBooking(id: string) {
  return updateData<Booking>('PATCH', `/bookings/${id}/approve`, {}, '/dashboard/manager/bookings')
}

export async function rejectBooking(id: string, reason: string) {
  return updateData<Booking>(
    'PATCH',
    `/bookings/${id}/reject`,
    { reason },
    '/dashboard/manager/bookings',
  )
}

export async function completeBooking(id: string) {
  return updateData<Booking>(
    'PATCH',
    `/bookings/${id}/complete`,
    {},
    '/dashboard/manager/bookings',
  )
}
