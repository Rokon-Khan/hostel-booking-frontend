export type Role = 'STUDENT' | 'MANAGER' | 'ADMIN'
export type UserStatus = 'ACTIVE' | 'BLOCKED'
export type Gender = 'MALE' | 'FEMALE'
export type BookingStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'PAID'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELLED'
export type PaymentStatus = 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'EXPIRED' | 'REFUNDED'

/** Mirrors the Prisma `User` model. Passwords are never part of the mock layer. */
export interface User {
  id: string
  name: string
  email: string
  role: Role
  status: UserStatus
  gender: Gender | null
  phone: string | null
  university: string | null
  avatarUrl: string | null
  createdAt: string
  updatedAt: string
}

export interface Hostel {
  id: string
  managerId: string
  name: string
  description: string
  address: string
  city: string
  area: string
  genderType: Gender
  amenities: string[]
  imageUrl: string | null
  isPublished: boolean
  deletedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface Room {
  id: string
  hostelId: string
  roomNumber: string
  floor: number
  isAc: boolean
  /** Smallest currency unit (poisha). ৳3,500 = 350000 */
  monthlyRent: number
  deletedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface Seat {
  id: string
  roomId: string
  label: string
  isActive: boolean
  createdAt: string
}

export interface Booking {
  id: string
  studentId: string
  seatId: string
  status: BookingStatus
  startDate: string
  months: number
  /** Price snapshot in poisha taken when the student applied. */
  monthlyRent: number
  totalAmount: number
  note: string | null
  rejectionReason: string | null
  cancelReason: string | null
  approvedById: string | null
  approvedAt: string | null
  paymentDueAt: string | null
  paidAt: string | null
  completedAt: string | null
  cancelledAt: string | null
  createdAt: string
  updatedAt: string
}

export interface Payment {
  id: string
  bookingId: string
  amount: number
  currency: string
  status: PaymentStatus
  stripeSessionId: string
  stripePaymentIntentId: string | null
  paidAt: string | null
  refundedAt: string | null
  createdAt: string
  updatedAt: string
}

export interface Review {
  id: string
  studentId: string
  hostelId: string
  rating: number
  comment: string
  createdAt: string
  updatedAt: string
}

export interface AuditLog {
  id: string
  actorId: string
  action: string
  targetType: string
  targetId: string
  metadata: Record<string, unknown> | null
  createdAt: string
}

export interface SeedData {
  users: User[]
  hostels: Hostel[]
  rooms: Room[]
  seats: Seat[]
  bookings: Booking[]
  payments: Payment[]
  reviews: Review[]
  auditLogs: AuditLog[]
}
