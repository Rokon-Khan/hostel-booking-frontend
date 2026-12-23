import type {
  Booking,
  BookingStatus,
  Hostel,
  Payment,
  Room,
  Seat,
  SeedData,
  User,
} from './types'

export const ACTIVE_BOOKING_STATUSES: BookingStatus[] = ['PENDING', 'APPROVED', 'PAID']

export type SeatAvailability = 'AVAILABLE' | 'HELD' | 'OCCUPIED' | 'INACTIVE'

export function getHostelRooms(state: SeedData, hostelId: string): Room[] {
  return state.rooms
    .filter((room) => room.hostelId === hostelId && !room.deletedAt)
    .sort((a, b) => a.roomNumber.localeCompare(b.roomNumber))
}

export function getRoomSeats(state: SeedData, roomId: string): Seat[] {
  return state.seats
    .filter((seat) => seat.roomId === roomId)
    .sort((a, b) => a.label.localeCompare(b.label))
}

export function getActiveBookingForSeat(state: SeedData, seatId: string): Booking | undefined {
  return state.bookings.find(
    (booking) => booking.seatId === seatId && ACTIVE_BOOKING_STATUSES.includes(booking.status),
  )
}

export function getActiveBookingForStudent(
  state: SeedData,
  studentId: string,
  excludeId?: string,
): Booking | undefined {
  return state.bookings.find(
    (booking) =>
      booking.studentId === studentId &&
      booking.id !== excludeId &&
      ACTIVE_BOOKING_STATUSES.includes(booking.status),
  )
}

export function getSeatAvailability(state: SeedData, seat: Seat): SeatAvailability {
  if (!seat.isActive) return 'INACTIVE'
  const booking = getActiveBookingForSeat(state, seat.id)
  if (!booking) return 'AVAILABLE'
  return booking.status === 'PAID' ? 'OCCUPIED' : 'HELD'
}

export function getSeatContext(state: SeedData, seatId: string) {
  const seat = state.seats.find((item) => item.id === seatId)
  const room = seat ? state.rooms.find((item) => item.id === seat.roomId) : undefined
  const hostel = room ? state.hostels.find((item) => item.id === room.hostelId) : undefined
  const booking = seat ? getActiveBookingForSeat(state, seatId) : undefined
  return { seat, room, hostel, booking }
}

export function isOverdue(booking: Booking, reference = Date.now()): boolean {
  return (
    booking.status === 'APPROVED' &&
    !!booking.paymentDueAt &&
    new Date(booking.paymentDueAt).getTime() < reference
  )
}

export function hostelRating(state: SeedData, hostelId: string): { average: number; count: number } {
  const list = state.reviews.filter((review) => review.hostelId === hostelId)
  if (!list.length) return { average: 0, count: 0 }
  const sum = list.reduce((total, review) => total + review.rating, 0)
  return { average: Math.round((sum / list.length) * 10) / 10, count: list.length }
}

export function hostelMinRent(state: SeedData, hostelId: string): number | null {
  const rents = getHostelRooms(state, hostelId).map((room) => room.monthlyRent)
  return rents.length ? Math.min(...rents) : null
}

export interface HostelOccupancy {
  totalSeats: number
  activeSeats: number
  occupied: number
  held: number
  available: number
  occupancyRate: number
}

export function hostelOccupancy(state: SeedData, hostelId: string): HostelOccupancy {
  const rooms = getHostelRooms(state, hostelId)
  const roomIds = new Set(rooms.map((room) => room.id))
  const seats = state.seats.filter((seat) => roomIds.has(seat.roomId) && seat.isActive)
  let occupied = 0
  let held = 0
  for (const seat of seats) {
    const booking = getActiveBookingForSeat(state, seat.id)
    if (!booking) continue
    if (booking.status === 'PAID') occupied += 1
    else held += 1
  }
  const totalSeats = seats.length
  return {
    totalSeats,
    activeSeats: totalSeats,
    occupied,
    held,
    available: totalSeats - occupied - held,
    occupancyRate: totalSeats ? Math.round(((occupied + held) / totalSeats) * 100) : 0,
  }
}

export function publishedHostels(state: SeedData): Hostel[] {
  return state.hostels.filter((hostel) => hostel.isPublished && !hostel.deletedAt)
}

export function managerHostels(state: SeedData, managerId: string): Hostel[] {
  return state.hostels.filter((hostel) => hostel.managerId === managerId && !hostel.deletedAt)
}

export function hostelBookingIds(state: SeedData, hostelId: string): Set<string> {
  const roomIds = new Set(getHostelRooms(state, hostelId).map((room) => room.id))
  const seatIds = new Set(
    state.seats.filter((seat) => roomIds.has(seat.roomId)).map((seat) => seat.id),
  )
  return new Set(
    state.bookings.filter((booking) => seatIds.has(booking.seatId)).map((booking) => booking.id),
  )
}

export function haveActiveBookings(state: SeedData, hostelId: string): boolean {
  const ids = hostelBookingIds(state, hostelId)
  return state.bookings.some(
    (booking) => ids.has(booking.id) && ACTIVE_BOOKING_STATUSES.includes(booking.status),
  )
}

export function findUser(state: SeedData, id: string | null | undefined): User | undefined {
  if (!id) return undefined
  return state.users.find((user) => user.id === id)
}

export function canStudentReview(state: SeedData, studentId: string, hostelId: string): boolean {
  const already = state.reviews.some(
    (review) => review.studentId === studentId && review.hostelId === hostelId,
  )
  if (already) return false
  return state.bookings.some((booking) => {
    if (booking.studentId !== studentId) return false
    if (booking.status !== 'PAID' && booking.status !== 'COMPLETED') return false
    const seat = state.seats.find((item) => item.id === booking.seatId)
    const room = seat ? state.rooms.find((item) => item.id === seat.roomId) : undefined
    return room?.hostelId === hostelId
  })
}

export interface ApplyCheckInput {
  studentId: string
  seatId: string
  startDate: string
  months: number
}

/** Mirrors the server-side rules for creating a booking application. */
export function validateApplication(
  state: SeedData,
  input: ApplyCheckInput,
): { ok: true; room: Room; hostel: Hostel; seat: Seat; total: number } | { ok: false; reason: string } {
  const student = findUser(state, input.studentId)
  if (!student || student.role !== 'STUDENT') {
    return { ok: false, reason: 'Only students can apply for a seat.' }
  }
  if (student.status === 'BLOCKED') {
    return { ok: false, reason: 'Your account is blocked. Contact the admin.' }
  }
  if (!student.gender) {
    return { ok: false, reason: 'Add your gender to your profile before applying.' }
  }
  if (getActiveBookingForStudent(state, student.id)) {
    return { ok: false, reason: 'You already have an active application or booking.' }
  }
  const seat = state.seats.find((item) => item.id === input.seatId)
  const room = seat ? state.rooms.find((item) => item.id === seat.roomId) : undefined
  const hostel = room ? state.hostels.find((item) => item.id === room.hostelId) : undefined
  if (!seat || !room || !hostel || room.deletedAt || hostel.deletedAt) {
    return { ok: false, reason: 'This seat is no longer available.' }
  }
  if (!hostel.isPublished) {
    return { ok: false, reason: 'This hostel is not published yet.' }
  }
  if (!seat.isActive) {
    return { ok: false, reason: 'This seat has been deactivated by the manager.' }
  }
  if (hostel.genderType !== student.gender) {
    return {
      ok: false,
      reason: `This hostel only accepts ${hostel.genderType === 'MALE' ? 'male' : 'female'} students.`,
    }
  }
  if (getActiveBookingForSeat(state, seat.id)) {
    return { ok: false, reason: 'Someone just applied for this seat. Please pick another one.' }
  }
  if (!Number.isInteger(input.months) || input.months < 1 || input.months > 12) {
    return { ok: false, reason: 'Stay length must be between 1 and 12 months.' }
  }
  const start = new Date(`${input.startDate}T00:00:00`)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  if (Number.isNaN(start.getTime()) || start.getTime() < today.getTime()) {
    return { ok: false, reason: 'Start date cannot be in the past.' }
  }
  return {
    ok: true,
    room,
    hostel,
    seat,
    total: room.monthlyRent * input.months,
  }
}

/* --------------------------------- metrics -------------------------------- */

export function lastNMonths(count = 6): Array<{ key: string; label: string; start: number; end: number }> {
  const result: Array<{ key: string; label: string; start: number; end: number }> = []
  const base = new Date()
  for (let i = count - 1; i >= 0; i--) {
    const start = new Date(base.getFullYear(), base.getMonth() - i, 1)
    const end = new Date(base.getFullYear(), base.getMonth() - i + 1, 1)
    result.push({
      key: `${start.getFullYear()}-${start.getMonth()}`,
      label: new Intl.DateTimeFormat('en-GB', { month: 'short' }).format(start),
      start: start.getTime(),
      end: end.getTime(),
    })
  }
  return result
}

export function revenueByMonth(payments: Payment[], bookingIds?: Set<string>, months = 6) {
  const buckets = lastNMonths(months)
  return buckets.map((bucket) => {
    const total = payments
      .filter((payment) => {
        if (payment.status !== 'SUCCEEDED' || !payment.paidAt) return false
        if (bookingIds && !bookingIds.has(payment.bookingId)) return false
        const paidAt = new Date(payment.paidAt).getTime()
        return paidAt >= bucket.start && paidAt < bucket.end
      })
      .reduce((sum, payment) => sum + payment.amount, 0)
    return { month: bucket.label, revenue: Math.round(total / 100) }
  })
}

export function managerRoomIds(state: SeedData, managerId: string): Set<string> {
  const hostelIds = new Set(managerHostels(state, managerId).map((hostel) => hostel.id))
  return new Set(
    state.rooms.filter((room) => hostelIds.has(room.hostelId)).map((room) => room.id),
  )
}

export function managerSeatIds(state: SeedData, managerId: string): Set<string> {
  const roomIds = managerRoomIds(state, managerId)
  return new Set(state.seats.filter((seat) => roomIds.has(seat.roomId)).map((seat) => seat.id))
}

export function managerBookingIds(state: SeedData, managerId: string): Set<string> {
  const seatIds = managerSeatIds(state, managerId)
  return new Set(
    state.bookings.filter((booking) => seatIds.has(booking.seatId)).map((booking) => booking.id),
  )
}

export function sumPaidAmount(payments: Payment[], bookingIds?: Set<string>): number {
  return payments
    .filter(
      (payment) =>
        payment.status === 'SUCCEEDED' &&
        (!bookingIds || bookingIds.has(payment.bookingId)),
    )
    .reduce((sum, payment) => sum + payment.amount, 0)
}

export function bookingStatusCounts(bookings: Booking[]): Record<BookingStatus, number> {
  const counts: Record<BookingStatus, number> = {
    PENDING: 0,
    APPROVED: 0,
    PAID: 0,
    COMPLETED: 0,
    REJECTED: 0,
    CANCELLED: 0,
  }
  for (const booking of bookings) counts[booking.status] += 1
  return counts
}

export interface BookingDetails {
  booking: Booking
  student?: User
  seat?: Seat
  room?: Room
  hostel?: Hostel
  payments: Payment[]
  approver?: User
}

export function bookingDetails(state: SeedData, bookingId: string): BookingDetails | null {
  const booking = state.bookings.find((item) => item.id === bookingId)
  if (!booking) return null
  const seat = state.seats.find((item) => item.id === booking.seatId)
  const room = seat ? state.rooms.find((item) => item.id === seat.roomId) : undefined
  const hostel = room ? state.hostels.find((item) => item.id === room.hostelId) : undefined
  return {
    booking,
    student: state.users.find((item) => item.id === booking.studentId),
    seat,
    room,
    hostel,
    payments: state.payments
      .filter((payment) => payment.bookingId === booking.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    approver: state.users.find((item) => item.id === booking.approvedById),
  }
}
