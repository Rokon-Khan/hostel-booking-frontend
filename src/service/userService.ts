'use server'

import { readData, updateData } from './api'
import type { User } from '@/lib/types'

export async function getMyProfile() {
  return readData<User>('/users/me')
}

export async function updateMyProfile(payload: FormData | Record<string, unknown>) {
  return updateData<User>('PATCH', '/users/me', payload, '/dashboard')
}

export async function updateMyPassword(payload: {
  oldPassword: string
  newPassword: string
}) {
  return updateData<{ message: string }>('PATCH', '/users/me/password', payload)
}
