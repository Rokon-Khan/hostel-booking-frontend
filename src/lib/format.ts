import type { BookingStatus, Gender, PaymentStatus, Role } from './types'

const takaFormatter = new Intl.NumberFormat('en-BD', { maximumFractionDigits: 0 })

/** Converts poisha to a readable taka string: 350000 -> "৳3,500" */
export function formatTaka(poisha: number): string {
  return `৳${takaFormatter.format(Math.round(poisha / 100))}`
}

export function formatTakaShort(poisha: number): string {
  const taka = Math.round(poisha / 100)
  if (taka >= 100000) return `৳${(taka / 100000).toFixed(taka % 100000 === 0 ? 0 : 1)}L`
  if (taka >= 1000) return `৳${(taka / 1000).toFixed(taka % 1000 === 0 ? 0 : 1)}k`
  return `৳${taka}`
}

export function formatDate(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function formatDateTime(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date)
}

export function formatMonth(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value
  return new Intl.DateTimeFormat('en-GB', { month: 'short' }).format(date)
}

export function timeAgo(value: string): string {
  const diff = Date.now() - new Date(value).getTime()
  const minutes = Math.round(diff / 60000)
  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  if (days < 30) return `${days}d ago`
  const months = Math.round(days / 30)
  if (months < 12) return `${months}mo ago`
  return `${Math.round(months / 12)}y ago`
}

export function formatCountdown(iso: string | null): string {
  if (!iso) return '—'
  const diff = new Date(iso).getTime() - Date.now()
  if (diff <= 0) return 'Overdue'
  const hours = Math.floor(diff / 3600000)
  const minutes = Math.floor((diff % 3600000) / 60000)
  if (hours >= 24) {
    const days = Math.floor(hours / 24)
    return `${days}d ${hours % 24}h left`
  }
  return `${hours}h ${minutes}m left`
}

export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

export function toDateInput(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10)
}

export const bookingStatusLabel: Record<BookingStatus, string> = {
  PENDING: 'Pending review',
  APPROVED: 'Approved · awaiting payment',
  PAID: 'Paid · staying',
  COMPLETED: 'Completed',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
}

export const bookingStatusShort: Record<BookingStatus, string> = {
  PENDING: 'Pending',
  APPROVED: 'Approved',
  PAID: 'Paid',
  COMPLETED: 'Completed',
  REJECTED: 'Rejected',
  CANCELLED: 'Cancelled',
}

export const paymentStatusLabel: Record<PaymentStatus, string> = {
  PENDING: 'Pending',
  PROCESSING: 'Processing',
  PAID: 'Paid',
  SUCCEEDED: 'Succeeded',
  FAILED: 'Failed',
  EXPIRED: 'Expired',
  REFUNDED: 'Refunded',
  PARTIALLY_REFUNDED: 'Partially refunded',
  CANCELLED: 'Cancelled',
}

export const roleLabel: Record<Role, string> = {
  STUDENT: 'Student',
  MANAGER: 'Manager',
  ADMIN: 'Admin',
}

export const genderLabel: Record<Gender, string> = {
  MALE: 'Boys',
  FEMALE: 'Girls',
  OTHER: 'All',
}

export const cityOptions = ['Jashore', 'Khulna', 'Dhaka'] as const

export const amenityOptions = [
  'WiFi',
  'Generator Backup',
  'Canteen',
  'Laundry',
  'CCTV',
  'Study Room',
  'Attached Bathroom',
  'Parking',
  'Rooftop',
  'Filtered Water',
] as const

export function safeImageUrl(url: string | null | undefined, fallback?: string): string | null {
  if (!url || url.includes('example.jpg')) return fallback ?? null
  return url
}
