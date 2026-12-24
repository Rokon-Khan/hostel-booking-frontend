'use server'

import { cookies } from 'next/headers'

import { getBaseUrl } from '@/config'
import type { ApiResponse, Role, User } from '@/lib/types'
import { createPublicData, readData } from '../api'
import { getValidToken } from './validToken'

async function storeAuthCookies(accessToken: string, refreshToken: string) {
  const cookieStore = await cookies()
  const isProd = process.env.NODE_ENV === 'production'
  cookieStore.set('accessToken', accessToken, {
    maxAge: 60 * 15, // 15 minutes
    httpOnly: true,
    secure: isProd,
    path: '/',
    sameSite: 'lax',
  })
  cookieStore.set('refreshToken', refreshToken, {
    maxAge: 60 * 60 * 24 * 7, // 7 days
    httpOnly: true,
    secure: isProd,
    path: '/',
    sameSite: 'lax',
  })
}

export async function login(payload: {
  email: string
  password: string
}): Promise<
  ApiResponse<{
    accessToken: string
    refreshToken: string
    role: Role
    user: User
  }>
> {
  const res = await createPublicData<{
    accessToken: string
    refreshToken: string
    role: Role
    user: User
  }>('/auth/login', payload)

  if (res.success && res.data?.accessToken && res.data?.refreshToken) {
    await storeAuthCookies(res.data.accessToken, res.data.refreshToken)
  }
  return res
}

export async function registerStudentAccount(payload: {
  fullName: string
  email: string
  gender: 'MALE' | 'FEMALE'
  password: string
}): Promise<ApiResponse<User>> {
  return createPublicData<User>('/auth/registration', payload)
}

export async function verifyEmailOtp(payload: {
  email: string
  otp: string
}): Promise<ApiResponse<{ message: string }>> {
  return createPublicData<{ message: string }>('/auth/verify-email', payload)
}

export async function resendOtp(payload: {
  email: string
  purpose: 'email_verification' | 'password_reset'
}): Promise<ApiResponse<{ message: string }>> {
  return createPublicData<{ message: string }>('/auth/resend-otp', payload)
}

export async function requestPasswordReset(payload: {
  email: string
}): Promise<ApiResponse<{ message: string }>> {
  return createPublicData<{ message: string }>('/auth/forgot-password', payload)
}

export async function confirmPasswordReset(payload: {
  email: string
  otp: string
  newPassword: string
}): Promise<ApiResponse<{ message: string }>> {
  return createPublicData<{ message: string }>('/auth/reset-password', payload)
}

export async function fetchCurrentUser(): Promise<User | null> {
  const token = await getValidToken()
  if (!token) return null
  const res = await readData<User>('/auth/me')
  if (!res.success || !res.data) return null
  return res.data
}

export async function logoutUser(): Promise<ApiResponse<null>> {
  try {
    const token = await getValidToken()
    if (token) {
      await fetch(`${getBaseUrl()}/auth/logout`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        cache: 'no-store',
      }).catch(() => undefined)
    }
    const cookieStore = await cookies()
    cookieStore.delete('accessToken')
    cookieStore.delete('refreshToken')
    return { success: true, message: 'Logged out successfully.', data: null }
  } catch {
    return { success: false, message: 'Failed to sign out.' }
  }
}
