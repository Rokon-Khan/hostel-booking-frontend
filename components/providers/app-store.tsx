'use client'

import * as React from 'react'
import { toast } from 'sonner'

import { createSeedData } from '@/lib/mock-data'
import {
  ACTIVE_BOOKING_STATUSES,
  canStudentReview,
  findUser,
  getActiveBookingForSeat,
  getActiveBookingForStudent,
  getHostelRooms,
  getRoomSeats,
  haveActiveBookings,
  managerHostels,
  validateApplication,
} from '@/lib/selectors'
import type {
  AuditLog,
  Booking,
  Hostel,
  Payment,
  Review,
  Role,
  Room,
  Seat,
  SeedData,
  User,
  UserStatus,
} from '@/lib/types'

const DAY = 24 * 60 * 60 * 1000
const HOUR = 60 * 60 * 1000
const nowIso = () => new Date().toISOString()
const newId = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`

/** Module-level cache so demo mutations survive role switching inside one session. */
let cachedSeed: SeedData | null = null

function loadSeed(): SeedData {
  if (!cachedSeed) cachedSeed = createSeedData()
  return cachedSeed
}

function settleOverdue(seed: SeedData): SeedData {
  const now = Date.now()
  let changed = false
  const bookings = seed.bookings.map((booking) => {
    if (booking.status === 'APPROVED' && booking.paymentDueAt && new Date(booking.paymentDueAt).getTime() < now) {
      changed = true
      return {
        ...booking,
        status: 'CANCELLED' as const,
        cancelReason: 'Payment window expired — cancelled automatically.',
        cancelledAt: new Date(now).toISOString(),
        updatedAt: new Date(now).toISOString(),
      }
    }
    return booking
  })
  const payments = seed.payments.map((payment) => {
    if (payment.status === 'PENDING' && now - new Date(payment.createdAt).getTime() > 24 * HOUR) {
      changed = true
      return { ...payment, status: 'EXPIRED' as const, updatedAt: new Date(now).toISOString() }
    }
    return payment
  })
  return changed ? { ...seed, bookings, payments } : seed
}

export interface NewHostelInput {
  name: string
  description: string
  address: string
  city: string
  area: string
  genderType: Hostel['genderType']
  amenities: string[]
  imageUrl?: string | null
  isPublished?: boolean
}

export interface NewRoomInput {
  roomNumber: string
  floor: number
  isAc: boolean
  monthlyRent: number
  seats: number
}

export interface ApplyInput {
  seatId: string
  startDate: string
  months: number
  note?: string
}

export interface ActionResult {
  ok: boolean
  error?: string
  id?: string
}

export interface AppStoreActions {
  applyForBooking: (input: ApplyInput) => ActionResult
  updatePendingBooking: (
    id: string,
    patch: { startDate: string; months: number; note?: string },
  ) => ActionResult
  cancelBooking: (id: string, reason?: string) => ActionResult
  deleteBooking: (id: string) => ActionResult
  payBooking: (bookingId: string) => ActionResult
  approveBooking: (id: string) => ActionResult
  rejectBooking: (id: string, reason: string) => ActionResult
  completeBooking: (id: string) => ActionResult
  refundPayment: (paymentId: string, reason: string) => ActionResult
  createHostel: (input: NewHostelInput) => ActionResult
  updateHostel: (id: string, patch: Partial<NewHostelInput>) => ActionResult
  setHostelPublished: (id: string, isPublished: boolean) => ActionResult
  deleteHostel: (id: string) => ActionResult
  addRoom: (hostelId: string, input: NewRoomInput) => ActionResult
  updateRoom: (
    id: string,
    patch: { roomNumber: string; floor: number; isAc: boolean; monthlyRent: number },
  ) => ActionResult
  deleteRoom: (id: string) => ActionResult
  addSeat: (roomId: string) => ActionResult
  toggleSeat: (seatId: string) => ActionResult
  deleteSeat: (seatId: string) => ActionResult
  updateProfile: (patch: Pick<User, 'name' | 'phone' | 'university' | 'gender'>) => ActionResult
  changeUserRole: (userId: string, role: Role) => ActionResult
  setUserStatus: (userId: string, status: UserStatus) => ActionResult
  addReview: (hostelId: string, rating: number, comment: string) => ActionResult
  updateReview: (id: string, rating: number, comment: string) => ActionResult
  deleteReview: (id: string) => ActionResult
}

interface AppStoreValue {
  state: SeedData
  currentUser: User | null
  actions: AppStoreActions
}

const AppStoreContext = React.createContext<AppStoreValue | null>(null)

export function AppStoreProvider({
  initialUserId,
  children,
}: {
  initialUserId: string | null
  children: React.ReactNode
}) {
  const [state, setState] = React.useState<SeedData>(() => loadSeed())
  const stateRef = React.useRef(state)
  stateRef.current = state

  React.useEffect(() => {
    setState((prev) => {
      const settled = settleOverdue(prev)
      if (settled !== prev) cachedSeed = settled
      return settled
    })
  }, [])

  const actions = React.useMemo<AppStoreActions>(() => {
    const update = (updater: (draft: SeedData) => void): SeedData => {
      const draft = structuredClone(stateRef.current)
      updater(draft)
      cachedSeed = draft
      stateRef.current = draft
      setState(draft)
      return draft
    }

    const actorId = () => initialUserId ?? 'u-admin'

    const log = (draft: SeedData, entry: Omit<AuditLog, 'id' | 'createdAt' | 'actorId'>) => {
      draft.auditLogs.unshift({
        id: newId('al'),
        actorId: actorId(),
        createdAt: nowIso(),
        ...entry,
      })
    }

    const currentUser = () => findUser(stateRef.current, initialUserId)

    return {
      applyForBooking(input) {
        const user = currentUser()
        if (!user) {
          toast.error('Please sign in as a student to apply.')
          return { ok: false, error: 'Not signed in' }
        }
        const check = validateApplication(stateRef.current, {
          studentId: user.id,
          seatId: input.seatId,
          startDate: input.startDate,
          months: input.months,
        })
        if (!check.ok) {
          toast.error(check.reason)
          return { ok: false, error: check.reason }
        }
        const id = newId('b')
        const timestamp = nowIso()
        update((draft) => {
          draft.bookings.unshift({
            id,
            studentId: user.id,
            seatId: input.seatId,
            status: 'PENDING',
            startDate: input.startDate,
            months: input.months,
            monthlyRent: check.room.monthlyRent,
            totalAmount: check.total,
            note: input.note?.trim() || null,
            rejectionReason: null,
            cancelReason: null,
            approvedById: null,
            approvedAt: null,
            paymentDueAt: null,
            paidAt: null,
            completedAt: null,
            cancelledAt: null,
            createdAt: timestamp,
            updatedAt: timestamp,
          })
        })
        toast.success('Application submitted', {
          description: `${check.hostel.name} · Room ${check.room.roomNumber} · Seat ${check.seat.label}`,
        })
        return { ok: true, id }
      },

      updatePendingBooking(id, patch) {
        const user = currentUser()
        const booking = stateRef.current.bookings.find((item) => item.id === id)
        if (!user || !booking || booking.studentId !== user.id) {
          toast.error('Application not found.')
          return { ok: false }
        }
        if (booking.status !== 'PENDING') {
          toast.error('Only pending applications can be edited.')
          return { ok: false }
        }
        if (!Number.isInteger(patch.months) || patch.months < 1 || patch.months > 12) {
          toast.error('Stay length must be between 1 and 12 months.')
          return { ok: false }
        }
        const today = new Date()
        today.setHours(0, 0, 0, 0)
        const start = new Date(`${patch.startDate}T00:00:00`)
        if (Number.isNaN(start.getTime()) || start.getTime() < today.getTime()) {
          toast.error('Start date cannot be in the past.')
          return { ok: false }
        }
        update((draft) => {
          const target = draft.bookings.find((item) => item.id === id)
          if (!target) return
          target.startDate = patch.startDate
          target.months = patch.months
          target.totalAmount = target.monthlyRent * patch.months
          target.note = patch.note?.trim() || null
          target.updatedAt = nowIso()
        })
        toast.success('Application updated')
        return { ok: true }
      },

      cancelBooking(id, reason) {
        const user = currentUser()
        const booking = stateRef.current.bookings.find((item) => item.id === id)
        if (!booking || !user) return { ok: false }
        const owns = booking.studentId === user.id
        const isAdmin = user.role === 'ADMIN'
        if (!owns && !isAdmin) {
          toast.error('You can only cancel your own booking.')
          return { ok: false }
        }
        if (!['PENDING', 'APPROVED'].includes(booking.status) && !(isAdmin && booking.status === 'PAID')) {
          toast.error('This booking can no longer be cancelled.')
          return { ok: false }
        }
        const timestamp = nowIso()
        update((draft) => {
          const target = draft.bookings.find((item) => item.id === id)
          if (!target) return
          target.status = 'CANCELLED'
          target.cancelReason = reason?.trim() || 'Cancelled by student.'
          target.cancelledAt = timestamp
          target.updatedAt = timestamp
          draft.payments.forEach((payment) => {
            if (payment.bookingId === id && payment.status === 'PENDING') {
              payment.status = 'EXPIRED'
              payment.updatedAt = timestamp
            }
          })
        })
        toast.success('Booking cancelled', {
          description: 'Any open checkout session has been expired.',
        })
        return { ok: true }
      },

      deleteBooking(id) {
        const user = currentUser()
        const booking = stateRef.current.bookings.find((item) => item.id === id)
        if (!user || !booking || booking.studentId !== user.id) return { ok: false }
        if (!['REJECTED', 'CANCELLED'].includes(booking.status)) {
          toast.error('Only rejected or cancelled bookings can be deleted.')
          return { ok: false }
        }
        const hasPayments = stateRef.current.payments.some((payment) => payment.bookingId === id)
        if (hasPayments) {
          toast.error('Bookings with payment records are kept for your history.')
          return { ok: false }
        }
        update((draft) => {
          draft.bookings = draft.bookings.filter((item) => item.id !== id)
        })
        toast.success('Booking removed from history')
        return { ok: true }
      },

      payBooking(bookingId) {
        const user = currentUser()
        const booking = stateRef.current.bookings.find((item) => item.id === bookingId)
        if (!user || !booking || booking.studentId !== user.id) {
          toast.error('Booking not found.')
          return { ok: false }
        }
        if (booking.status !== 'APPROVED') {
          toast.error('This booking is not awaiting payment.')
          return { ok: false }
        }
        if (booking.paymentDueAt && new Date(booking.paymentDueAt).getTime() < Date.now()) {
          toast.error('The payment window has expired.')
          return { ok: false }
        }
        const timestamp = nowIso()
        update((draft) => {
          const target = draft.bookings.find((item) => item.id === bookingId)
          if (!target) return
          target.status = 'PAID'
          target.paidAt = timestamp
          target.updatedAt = timestamp
          draft.payments.unshift({
            id: newId('p'),
            bookingId,
            amount: target.totalAmount,
            currency: 'bdt',
            status: 'SUCCEEDED',
            stripeSessionId: `cs_test_${newId('sess')}`,
            stripePaymentIntentId: `pi_test_${newId('intent')}`,
            paidAt: timestamp,
            refundedAt: null,
            createdAt: timestamp,
            updatedAt: timestamp,
          })
        })
        toast.success('Payment confirmed', {
          description: 'Your seat is now reserved. The manager will complete check-in at move-in.',
        })
        return { ok: true }
      },

      approveBooking(id) {
        const user = currentUser()
        const booking = stateRef.current.bookings.find((item) => item.id === id)
        if (!user || !booking || user.role !== 'MANAGER') return { ok: false }
        if (booking.status !== 'PENDING') {
          toast.error('Only pending applications can be approved.')
          return { ok: false }
        }
        const timestamp = nowIso()
        update((draft) => {
          const target = draft.bookings.find((item) => item.id === id)
          if (!target) return
          target.status = 'APPROVED'
          target.approvedById = user.id
          target.approvedAt = timestamp
          target.paymentDueAt = new Date(Date.now() + 48 * HOUR).toISOString()
          target.updatedAt = timestamp
        })
        toast.success('Application approved', {
          description: 'The student has 48 hours to complete payment.',
        })
        return { ok: true }
      },

      rejectBooking(id, reason) {
        const user = currentUser()
        const booking = stateRef.current.bookings.find((item) => item.id === id)
        if (!user || !booking || user.role !== 'MANAGER') return { ok: false }
        if (booking.status !== 'PENDING') {
          toast.error('Only pending applications can be rejected.')
          return { ok: false }
        }
        const trimmed = reason.trim()
        if (trimmed.length < 5) {
          toast.error('Please give the student a short reason.')
          return { ok: false }
        }
        const timestamp = nowIso()
        update((draft) => {
          const target = draft.bookings.find((item) => item.id === id)
          if (!target) return
          target.status = 'REJECTED'
          target.rejectionReason = trimmed
          target.approvedById = user.id
          target.approvedAt = timestamp
          target.updatedAt = timestamp
        })
        toast.success('Application rejected')
        return { ok: true }
      },

      completeBooking(id) {
        const user = currentUser()
        const booking = stateRef.current.bookings.find((item) => item.id === id)
        if (!user || !booking || user.role !== 'MANAGER') return { ok: false }
        if (booking.status !== 'PAID') {
          toast.error('Only paid bookings can be completed at check-out.')
          return { ok: false }
        }
        const timestamp = nowIso()
        update((draft) => {
          const target = draft.bookings.find((item) => item.id === id)
          if (!target) return
          target.status = 'COMPLETED'
          target.completedAt = timestamp
          target.updatedAt = timestamp
        })
        toast.success('Stay marked as completed')
        return { ok: true }
      },

      refundPayment(paymentId, reason) {
        const user = currentUser()
        const payment = stateRef.current.payments.find((item) => item.id === paymentId)
        if (!user || user.role !== 'ADMIN' || !payment) return { ok: false }
        if (payment.status !== 'SUCCEEDED') {
          toast.error('Only successful payments can be refunded.')
          return { ok: false }
        }
        const trimmed = reason.trim() || 'Refund issued by admin.'
        const timestamp = nowIso()
        const booking = stateRef.current.bookings.find((item) => item.id === payment.bookingId)
        update((draft) => {
          const target = draft.payments.find((item) => item.id === paymentId)
          if (!target) return
          target.status = 'REFUNDED'
          target.refundedAt = timestamp
          target.updatedAt = timestamp
          const targetBooking = draft.bookings.find((item) => item.id === target.bookingId)
          if (targetBooking) {
            targetBooking.status = 'CANCELLED'
            targetBooking.cancelReason = trimmed
            targetBooking.cancelledAt = timestamp
            targetBooking.updatedAt = timestamp
          }
          draft.payments.forEach((item) => {
            if (item.bookingId === target.bookingId && item.status === 'PENDING') {
              item.status = 'EXPIRED'
              item.updatedAt = timestamp
            }
          })
          log(draft, {
            action: 'REFUND_ISSUED',
            targetType: 'Payment',
            targetId: target.id,
            metadata: {
              amount: target.amount,
              bookingId: target.bookingId,
              student: booking ? findUser(draft, booking.studentId)?.name : undefined,
            },
          })
          if (targetBooking) {
            log(draft, {
              action: 'BOOKING_CANCELLED',
              targetType: 'Booking',
              targetId: targetBooking.id,
              metadata: { reason: trimmed },
            })
          }
        })
        toast.success('Refund issued', { description: 'The booking was cancelled and logged.' })
        return { ok: true }
      },

      createHostel(input) {
        const user = currentUser()
        if (!user || user.role !== 'MANAGER') return { ok: false }
        const id = newId('h')
        const timestamp = nowIso()
        update((draft) => {
          draft.hostels.unshift({
            id,
            managerId: user.id,
            name: input.name.trim(),
            description: input.description.trim(),
            address: input.address.trim(),
            city: input.city.trim(),
            area: input.area.trim(),
            genderType: input.genderType,
            amenities: input.amenities,
            imageUrl: input.imageUrl || null,
            isPublished: input.isPublished ?? false,
            deletedAt: null,
            createdAt: timestamp,
            updatedAt: timestamp,
          })
        })
        toast.success('Hostel created', { description: 'Add rooms and seats, then publish it.' })
        return { ok: true, id }
      },

      updateHostel(id, patch) {
        const user = currentUser()
        if (!user || user.role !== 'MANAGER') return { ok: false }
        update((draft) => {
          const target = draft.hostels.find((item) => item.id === id)
          if (!target) return
          Object.assign(target, {
            ...patch,
            name: patch.name?.trim() ?? target.name,
            description: patch.description?.trim() ?? target.description,
            address: patch.address?.trim() ?? target.address,
            city: patch.city?.trim() ?? target.city,
            area: patch.area?.trim() ?? target.area,
            updatedAt: nowIso(),
          })
        })
        toast.success('Hostel updated')
        return { ok: true }
      },

      setHostelPublished(id, isPublished) {
        update((draft) => {
          const target = draft.hostels.find((item) => item.id === id)
          if (!target) return
          target.isPublished = isPublished
          target.updatedAt = nowIso()
        })
        toast.success(isPublished ? 'Hostel published' : 'Hostel moved to drafts')
        return { ok: true }
      },

      deleteHostel(id) {
        if (haveActiveBookings(stateRef.current, id)) {
          toast.error('This hostel has active bookings', {
            description: 'Cancel or complete them before deleting.',
          })
          return { ok: false }
        }
        update((draft) => {
          const target = draft.hostels.find((item) => item.id === id)
          if (!target) return
          target.deletedAt = nowIso()
          target.isPublished = false
        })
        toast.success('Hostel deleted')
        return { ok: true }
      },

      addRoom(hostelId, input) {
        const number = input.roomNumber.trim()
        if (!number) {
          toast.error('Room number is required.')
          return { ok: false }
        }
        const clash = getHostelRooms(stateRef.current, hostelId).some(
          (room) => room.roomNumber.toLowerCase() === number.toLowerCase(),
        )
        if (clash) {
          toast.error(`Room ${number} already exists in this hostel.`)
          return { ok: false }
        }
        if (!Number.isInteger(input.monthlyRent) || input.monthlyRent < 100000) {
          toast.error('Monthly rent must be at least ৳1,000.')
          return { ok: false }
        }
        if (!Number.isInteger(input.seats) || input.seats < 1 || input.seats > 6) {
          toast.error('Between 1 and 6 seats per room.')
          return { ok: false }
        }
        const id = newId('rm')
        const timestamp = nowIso()
        update((draft) => {
          draft.rooms.push({
            id,
            hostelId,
            roomNumber: number,
            floor: input.floor,
            isAc: input.isAc,
            monthlyRent: input.monthlyRent,
            deletedAt: null,
            createdAt: timestamp,
            updatedAt: timestamp,
          })
          const labels = 'ABCDEF'
          for (let i = 0; i < input.seats; i++) {
            draft.seats.push({
              id: `${id}-${labels[i]}`,
              roomId: id,
              label: labels[i],
              isActive: true,
              createdAt: timestamp,
            })
          }
        })
        toast.success(`Room ${number} added`)
        return { ok: true, id }
      },

      updateRoom(id, patch) {
        const clash = stateRef.current.rooms.some((room) => {
          if (room.id === id || room.deletedAt) return false
          const current = stateRef.current.rooms.find((item) => item.id === id)
          return (
            current &&
            room.hostelId === current.hostelId &&
            room.roomNumber.toLowerCase() === patch.roomNumber.trim().toLowerCase()
          )
        })
        if (clash) {
          toast.error('Another room already uses that number.')
          return { ok: false }
        }
        update((draft) => {
          const target = draft.rooms.find((item) => item.id === id)
          if (!target) return
          target.roomNumber = patch.roomNumber.trim()
          target.floor = patch.floor
          target.isAc = patch.isAc
          target.monthlyRent = patch.monthlyRent
          target.updatedAt = nowIso()
        })
        toast.success('Room updated')
        return { ok: true }
      },

      deleteRoom(id) {
        const seats = getRoomSeats(stateRef.current, id)
        const occupied = seats.find((seat) => getActiveBookingForSeat(stateRef.current, seat.id))
        if (occupied) {
          toast.error('This room still has an active booking.')
          return { ok: false }
        }
        update((draft) => {
          const target = draft.rooms.find((item) => item.id === id)
          if (!target) return
          target.deletedAt = nowIso()
          target.updatedAt = nowIso()
        })
        toast.success('Room removed')
        return { ok: true }
      },

      addSeat(roomId) {
        const existing = getRoomSeats(stateRef.current, roomId)
        const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
        const next = alphabet.find((letter) => !existing.some((seat) => seat.label === letter))
        if (!next) {
          toast.error('This room has reached the seat limit.')
          return { ok: false }
        }
        const timestamp = nowIso()
        update((draft) => {
          draft.seats.push({
            id: `${roomId}-${next}-${Date.now().toString(36)}`,
            roomId,
            label: next,
            isActive: true,
            createdAt: timestamp,
          })
        })
        toast.success(`Seat ${next} added`)
        return { ok: true }
      },

      toggleSeat(seatId) {
        const seat = stateRef.current.seats.find((item) => item.id === seatId)
        if (!seat) return { ok: false }
        if (seat.isActive && getActiveBookingForSeat(stateRef.current, seatId)) {
          toast.error('This seat is held by an active booking.')
          return { ok: false }
        }
        update((draft) => {
          const target = draft.seats.find((item) => item.id === seatId)
          if (!target) return
          target.isActive = !target.isActive
        })
        toast.success(seat.isActive ? `Seat ${seat.label} deactivated` : `Seat ${seat.label} reactivated`)
        return { ok: true }
      },

      deleteSeat(seatId) {
        const seat = stateRef.current.seats.find((item) => item.id === seatId)
        if (!seat) return { ok: false }
        if (getActiveBookingForSeat(stateRef.current, seatId)) {
          toast.error('Cannot delete a seat with an active booking.')
          return { ok: false }
        }
        const used = stateRef.current.bookings.some((booking) => booking.seatId === seatId)
        update((draft) => {
          if (used) {
            const target = draft.seats.find((item) => item.id === seatId)
            if (target) target.isActive = false
          } else {
            draft.seats = draft.seats.filter((item) => item.id !== seatId)
          }
        })
        toast.success(used ? 'Seat deactivated (booking history kept)' : 'Seat deleted')
        return { ok: true }
      },

      updateProfile(patch) {
        const user = currentUser()
        if (!user) return { ok: false }
        if (patch.name.trim().length < 3) {
          toast.error('Name must be at least 3 characters.')
          return { ok: false }
        }
        update((draft) => {
          const target = draft.users.find((item) => item.id === user.id)
          if (!target) return
          target.name = patch.name.trim()
          target.phone = patch.phone?.trim() || null
          target.university = patch.university?.trim() || null
          target.gender = patch.gender
          target.updatedAt = nowIso()
        })
        toast.success('Profile updated')
        return { ok: true }
      },

      changeUserRole(userId, role) {
        const actor = currentUser()
        if (!actor || actor.role !== 'ADMIN') return { ok: false }
        if (actor.id === userId) {
          toast.error('You cannot change your own role.')
          return { ok: false }
        }
        const target = findUser(stateRef.current, userId)
        if (!target) return { ok: false }
        if (target.role === role) return { ok: true }
        if (target.role === 'MANAGER' && managerHostels(stateRef.current, target.id).length > 0) {
          toast.error('This manager still has hostels', {
            description: 'Reassign or delete their hostels before changing the role.',
          })
          return { ok: false }
        }
        update((draft) => {
          const user = draft.users.find((item) => item.id === userId)
          if (!user) return
          const from = user.role
          user.role = role
          user.updatedAt = nowIso()
          log(draft, {
            action: 'ROLE_CHANGED',
            targetType: 'User',
            targetId: user.id,
            metadata: { name: user.name, from, to: role },
          })
        })
        toast.success(`${target.name} is now ${role.toLowerCase()}`)
        return { ok: true }
      },

      setUserStatus(userId, status) {
        const actor = currentUser()
        if (!actor || actor.role !== 'ADMIN') return { ok: false }
        if (actor.id === userId) {
          toast.error('You cannot block your own account.')
          return { ok: false }
        }
        const target = findUser(stateRef.current, userId)
        if (!target) return { ok: false }
        if (target.status === status) return { ok: true }
        const timestamp = nowIso()
        update((draft) => {
          const user = draft.users.find((item) => item.id === userId)
          if (!user) return
          user.status = status
          user.updatedAt = timestamp
          if (status === 'BLOCKED') {
            draft.bookings.forEach((booking) => {
              if (booking.studentId === userId && booking.status === 'APPROVED') {
                booking.status = 'CANCELLED'
                booking.cancelReason = 'Account blocked by admin.'
                booking.cancelledAt = timestamp
                booking.updatedAt = timestamp
                draft.payments.forEach((payment) => {
                  if (payment.bookingId === booking.id && payment.status === 'PENDING') {
                    payment.status = 'EXPIRED'
                    payment.updatedAt = timestamp
                  }
                })
              }
            })
          }
          log(draft, {
            action: status === 'BLOCKED' ? 'USER_BLOCKED' : 'USER_UNBLOCKED',
            targetType: 'User',
            targetId: user.id,
            metadata: { name: user.name },
          })
        })
        toast.success(status === 'BLOCKED' ? `${target.name} has been blocked` : `${target.name} is active again`)
        return { ok: true }
      },

      addReview(hostelId, rating, comment) {
        const user = currentUser()
        if (!user) return { ok: false }
        if (!canStudentReview(stateRef.current, user.id, hostelId)) {
          toast.error('Only students with a paid or completed stay can review.')
          return { ok: false }
        }
        if (rating < 1 || rating > 5) {
          toast.error('Choose a rating between 1 and 5.')
          return { ok: false }
        }
        if (comment.trim().length < 12) {
          toast.error('Tell other students a little more (at least 12 characters).')
          return { ok: false }
        }
        const timestamp = nowIso()
        update((draft) => {
          draft.reviews.unshift({
            id: newId('rv'),
            studentId: user.id,
            hostelId,
            rating,
            comment: comment.trim(),
            createdAt: timestamp,
            updatedAt: timestamp,
          })
        })
        toast.success('Thanks for your review!')
        return { ok: true }
      },

      updateReview(id, rating, comment) {
        const user = currentUser()
        const review = stateRef.current.reviews.find((item) => item.id === id)
        if (!user || !review || review.studentId !== user.id) return { ok: false }
        if (comment.trim().length < 12) {
          toast.error('Review is too short.')
          return { ok: false }
        }
        update((draft) => {
          const target = draft.reviews.find((item) => item.id === id)
          if (!target) return
          target.rating = rating
          target.comment = comment.trim()
          target.updatedAt = nowIso()
        })
        toast.success('Review updated')
        return { ok: true }
      },

      deleteReview(id) {
        const user = currentUser()
        const review = stateRef.current.reviews.find((item) => item.id === id)
        if (!user || !review) return { ok: false }
        if (review.studentId !== user.id && user.role !== 'ADMIN') {
          toast.error('You can only delete your own review.')
          return { ok: false }
        }
        update((draft) => {
          draft.reviews = draft.reviews.filter((item) => item.id !== id)
        })
        toast.success('Review deleted')
        return { ok: true }
      },
    }
  }, [initialUserId])

  const currentUser = React.useMemo(
    () => state.users.find((user) => user.id === initialUserId) ?? null,
    [state.users, initialUserId],
  )

  const value = React.useMemo(
    () => ({ state, currentUser, actions }),
    [state, currentUser, actions],
  )

  return <AppStoreContext.Provider value={value}>{children}</AppStoreContext.Provider>
}

export function useAppStore(): AppStoreValue {
  const context = React.useContext(AppStoreContext)
  if (!context) throw new Error('useAppStore must be used inside AppStoreProvider')
  return context
}

export type { Payment, Review, Room, Seat }
