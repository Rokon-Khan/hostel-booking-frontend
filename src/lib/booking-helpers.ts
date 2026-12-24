import type { Booking } from './types'

export function computeStayEndDate(startDateIso: string, months: number): Date {
  const start = new Date(startDateIso)
  const targetYear = start.getUTCFullYear()
  const targetMonth = start.getUTCMonth() + months
  const day = start.getUTCDate()
  const end = new Date(Date.UTC(targetYear, targetMonth, 1))
  const lastDayOfTargetMonth = new Date(
    Date.UTC(end.getUTCFullYear(), end.getUTCMonth() + 1, 0),
  ).getUTCDate()
  end.setUTCDate(Math.min(day, lastDayOfTargetMonth))
  end.setUTCHours(23, 59, 59, 999)
  return end
}

export function isActiveBookingInHostel(
  booking: Booking,
  hostelId: string,
  nowMs = Date.now(),
): boolean {
  if (booking.seat?.room?.hostelId !== hostelId) return false
  if (booking.status === 'PENDING' || booking.status === 'APPROVED') return true
  if (booking.status === 'PAID') {
    return computeStayEndDate(booking.startDate, booking.months).getTime() > nowMs
  }
  return false
}
