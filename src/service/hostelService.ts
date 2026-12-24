'use server'

import {
  createData,
  deleteData,
  readData,
  readPublicData,
  updateData,
} from './api'
import type { Hostel, Room, Seat } from '@/lib/types'

export interface HostelQueryParams {
  search?: string
  city?: string
  gender?: string
  minRent?: number
  maxRent?: number
  isAc?: boolean
  sort?: 'newest' | 'rent_asc' | 'rent_desc' | 'rating'
  page?: number
  limit?: number
}

export interface ManagedHostelQueryParams {
  search?: string
  city?: string
  gender?: string
  isPublished?: string
  dateFrom?: string
  dateTo?: string
  page?: number
  limit?: number
}

export async function getPublicHostels(query: HostelQueryParams = {}) {
  return readPublicData<Hostel[]>('/hostels', ['hostels'], { ...query }, false)
}

export async function getHostelById(id: string) {
  const authRes = await readData<Hostel>(`/hostels/${id}`)
  if (authRes.success) return authRes
  return readPublicData<Hostel>(`/hostels/${id}`, [`hostel-${id}`], undefined, false)
}

export async function getHostelRooms(id: string) {
  const authRes = await readData<Room[]>(`/hostels/${id}/rooms`)
  if (authRes.success) return authRes
  return readPublicData<Room[]>(`/hostels/${id}/rooms`, [`hostel-rooms-${id}`], undefined, false)
}

export async function getManagerHostels(params: ManagedHostelQueryParams = {}) {
  return readData<Hostel[]>('/manager/hostels', { ...params })
}

export async function getAdminHostels(params: ManagedHostelQueryParams = {}) {
  return readData<Hostel[]>('/admin/hostels', { ...params })
}

const hostelListPaths = ['/dashboard/manager/hostels', '/dashboard/admin/hostels']
const hostelDetailPaths = (hostelId: string) => [
  `/dashboard/manager/hostels/${hostelId}`,
  `/dashboard/admin/hostels/${hostelId}`,
]

export async function createHostel(formData: FormData) {
  return createData<Hostel>('/hostels', formData, hostelListPaths)
}

export async function updateHostel(id: string, payload: FormData | Record<string, unknown>) {
  return updateData<Hostel>('PATCH', `/hostels/${id}`, payload, [
    ...hostelListPaths,
    ...hostelDetailPaths(id),
  ])
}

export async function deleteHostel(id: string) {
  return deleteData<Hostel>(`/hostels/${id}`, hostelListPaths)
}

export async function addRoom(
  hostelId: string,
  payload: {
    roomNumber: string
    floor: number
    isAc: boolean
    monthlyRent: number
    seats: number
  },
) {
  return createData<Room>(
    `/hostels/${hostelId}/rooms`,
    payload,
    hostelDetailPaths(hostelId),
  )
}

export async function updateRoom(
  roomId: string,
  hostelId: string,
  payload: { roomNumber?: string; floor?: number; isAc?: boolean; monthlyRent?: number },
) {
  return updateData<Room>(
    'PATCH',
    `/rooms/${roomId}`,
    payload,
    hostelDetailPaths(hostelId),
  )
}

export async function deleteRoom(roomId: string, hostelId: string) {
  return deleteData<Room>(`/rooms/${roomId}`, hostelDetailPaths(hostelId))
}

export async function addSeat(roomId: string, hostelId: string, label?: string) {
  return createData<Seat>(
    `/rooms/${roomId}/seats`,
    label ? { label } : {},
    hostelDetailPaths(hostelId),
  )
}

export async function updateSeat(
  seatId: string,
  hostelId: string,
  payload: { label?: string; isActive?: boolean },
) {
  return updateData<Seat>(
    'PATCH',
    `/seats/${seatId}`,
    payload,
    hostelDetailPaths(hostelId),
  )
}

export async function deleteSeat(seatId: string, hostelId: string) {
  return deleteData<Seat>(`/seats/${seatId}`, hostelDetailPaths(hostelId))
}
