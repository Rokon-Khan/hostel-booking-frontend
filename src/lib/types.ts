export type Role = 'STUDENT' | 'MANAGER' | 'ADMIN'
export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'BLOCKED' | 'DELETED'
export type Gender = 'MALE' | 'FEMALE' | 'OTHER'
export type BookingStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'PAID'
  | 'COMPLETED'
  | 'REJECTED'
  | 'CANCELLED'
export type PaymentStatus =
  | 'PENDING'
  | 'PROCESSING'
  | 'PAID'
  | 'FAILED'
  | 'REFUNDED'
  | 'PARTIALLY_REFUNDED'
  | 'CANCELLED'
  | 'SUCCEEDED'
  | 'EXPIRED'
export type SeatAvailability = 'AVAILABLE' | 'HELD' | 'OCCUPIED' | 'INACTIVE'

export interface PaginationMeta {
  page: number
  limit: number
  total: number
  totalPages: number
  hasPrevPage: boolean
  hasNextPage: boolean
}

export interface ApiErrorSource {
  path: string | number
  message: string
}

export interface ApiResponse<T = unknown> {
  success: boolean
  message: string
  data?: T
  meta?: PaginationMeta
  errorSources?: ApiErrorSource[]
}

export interface User {
  id: string
  email: string
  fullName: string
  name?: string // convenience alias for legacy components
  phoneNumber: string | null
  profilePhoto: string | null
  address: string | null
  profession: string | null
  bio: string | null
  university: string | null
  gender: Gender | null
  dateOfBirth: string | null
  role: Role
  status: UserStatus
  isEmailVerified: boolean
  createdAt: string
  updatedAt: string
  _count?: {
    managedHostels: number
  }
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
  manager?: {
    id: string
    fullName: string
    email?: string
    phoneNumber: string | null
    profilePhoto: string | null
    role: Role
  }
  minRent?: number | null
  maxRent?: number | null
  hasAc?: boolean
  roomCount?: number
  totalSeats?: number
  availableSeats?: number
  heldSeats?: number
  occupiedSeats?: number
  occupancyRate?: number
  avgRating?: number
  reviewCount?: number
}

export interface Seat {
  id: string
  roomId: string
  label: string
  isActive: boolean
  availability?: SeatAvailability
  createdAt: string
  activeBooking?: {
    id: string
    status: BookingStatus
    student?: {
      id: string
      fullName: string
      email: string
    }
  }
}

export interface Room {
  id: string
  hostelId: string
  roomNumber: string
  floor: number
  isAc: boolean
  /** Smallest currency unit (poisha). ৳3,500 = 350000 */
  monthlyRent: number
  deletedAt?: string | null
  createdAt: string
  updatedAt: string
  seats?: Seat[]
}

export interface InvoiceSummary {
  id: string
  invoiceNumber: string
  status: 'ISSUED' | 'REFUNDED' | 'VOID'
  pdfUrl: string | null
  issuedAt: string
  emailedAt?: string | null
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
  invoice?: InvoiceSummary | null
  booking?: Booking
}

export interface Booking {
  id: string
  studentId: string
  seatId: string
  status: BookingStatus
  startDate: string
  months: number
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
  student?: {
    id: string
    fullName: string
    email: string
    phoneNumber: string | null
    university: string | null
    gender: Gender | null
    profilePhoto: string | null
  }
  approvedBy?: {
    id: string
    fullName: string
    email: string
    role: Role
  } | null
  seat?: Seat & {
    room: Room & {
      hostel: Hostel
    }
  }
  payments?: Payment[]
}

export interface Review {
  id: string
  studentId: string
  hostelId: string
  rating: number
  comment: string
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'FLAGGED'
  createdAt: string
  updatedAt: string
  student?: {
    id: string
    fullName: string
    university: string | null
    profilePhoto: string | null
  }
  hostel?: {
    id: string
    name: string
    city: string
  }
}

export interface AuditLog {
  id: string
  actorId: string
  action: string
  targetType: string
  targetId: string
  deviceIp: string | null
  metadata: Record<string, unknown> | null
  createdAt: string
  actor?: {
    id: string
    fullName: string
    email: string
    role: Role
  }
}

export interface ReviewListPayload {
  reviews: Review[]
  summary: {
    average: number
    count: number
    distribution: Array<{ star: number; count: number }>
  }
}

export interface AdminStats {
  users: {
    total: number
    students: number
    managers: number
    admins: number
    blocked: number
  }
  hostels: {
    total: number
    published: number
    draftOrRemoved: number
  }
  occupancy: {
    totalSeats: number
    occupiedSeats: number
    heldSeats: number
    rate: number
  }
  bookings: {
    total: number
    active: number
    byStatus: Record<BookingStatus, number>
  }
  revenue: {
    collected: number
    refunded: number
    monthly: Array<{ key: string; label: string; revenue: number }>
  }
  recentLogs: AuditLog[]
}

export interface ManagerStats {
  pendingRequests: number
  paidStays: number
  hostels: {
    total: number
    published: number
    draft: number
  }
  seats: {
    total: number
    filled: number
    occupancyRate: number
  }
  revenue: {
    collected: number
    monthly: Array<{ key: string; label: string; revenue: number }>
  }
  hostelOccupancy: Array<{
    id: string
    name: string
    imageUrl: string | null
    isPublished: boolean
    totalSeats: number
    filledSeats: number
    occupancyRate: number
  }>
}

export interface StudentStats {
  totalBookings: number
  pendingCount: number
  approvedDue: Booking | null
  activeBooking: Booking | null
  totalPaid: number
  succeededPaymentsCount: number
}

export interface PublicStats {
  hostelCount: number
  seatCount: number
  cityCount: number
  avgRating: number
  reviewCount: number
  featuredReviews: Review[]
}
