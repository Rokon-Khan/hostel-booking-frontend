'use server'

import { jwtDecode } from 'jwt-decode'
import { cookies } from 'next/headers'

import { getBaseUrl } from '@/config'
import type { Role } from '@/lib/types'

const isTokenExpired = (token: string): boolean => {
  try {
    const { exp } = jwtDecode<{ exp: number }>(token)
    return exp * 1000 < Date.now() + 10_000
  } catch {
    return true
  }
}

export async function getNewToken(): Promise<string | null> {
  const cookieStore = await cookies()
  const refreshToken = cookieStore.get('refreshToken')?.value
  if (!refreshToken) return null

  try {
    const res = await fetch(`${getBaseUrl()}/auth/refresh-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Cookie: `refreshToken=${refreshToken}`,
      },
      body: JSON.stringify({ refreshToken }),
      cache: 'no-store',
    })
    if (!res.ok) return null
    const data = await res.json().catch(() => null)
    const newAccessToken = data?.data?.accessToken as string | undefined
    if (!data?.success || !newAccessToken) return null

    // Safely attempt cookie write (succeeds in Server Actions; ignored inside RSC render)
    try {
      const isProd = process.env.NODE_ENV === 'production'
      cookieStore.set('accessToken', newAccessToken, {
        maxAge: 60 * 15,
        httpOnly: true,
        secure: isProd,
        path: '/',
        sameSite: 'lax',
      })
      cookieStore.set('refreshToken', refreshToken, {
        maxAge: 60 * 60 * 24 * 7,
        httpOnly: true,
        secure: isProd,
        path: '/',
        sameSite: 'lax',
      })
    } catch {
      // Cookie mutation is handled by proxy.ts during RSC navigations
    }

    return newAccessToken
  } catch {
    return null
  }
}

export async function getValidToken(): Promise<string | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value ?? null
  const refreshToken = cookieStore.get('refreshToken')?.value ?? null

  if (!refreshToken) return null
  if (token && !isTokenExpired(token)) return token

  return getNewToken()
}

export async function getDecodedToken(): Promise<{
  id: string
  email: string
  role: Role
} | null> {
  const token = await getValidToken()
  if (!token) return null
  try {
    return jwtDecode<{ id: string; email: string; role: Role }>(token)
  } catch {
    return null
  }
}
