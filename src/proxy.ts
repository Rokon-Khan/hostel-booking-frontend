import { jwtDecode } from 'jwt-decode'
import { NextRequest, NextResponse } from 'next/server'

import { getBaseUrl } from '@/config'
import type { Role } from '@/lib/types'

const isTokenExpired = (token: string): boolean => {
  try {
    const { exp } = jwtDecode<{ exp: number }>(token)
    return exp * 1000 < Date.now() + 5_000
  } catch {
    return true
  }
}

const dashboardForRole = (role: string | null): string => {
  switch (role?.toUpperCase()) {
    case 'ADMIN':
      return '/dashboard/admin'
    case 'MANAGER':
      return '/dashboard/manager'
    default:
      return '/dashboard/student'
  }
}

const authPages = ['/login', '/register', '/verify-email', '/forgot-password', '/reset-password']

function setSessionCookies(response: NextResponse, accessToken: string, refreshToken: string) {
  const isProd = process.env.NODE_ENV === 'production'
  response.cookies.set('accessToken', accessToken, {
    maxAge: 60 * 15, // 15 minutes
    httpOnly: true,
    secure: isProd,
    path: '/',
    sameSite: 'lax',
  })
  response.cookies.set('refreshToken', refreshToken, {
    maxAge: 60 * 60 * 24 * 7, // 7 days
    httpOnly: true,
    secure: isProd,
    path: '/',
    sameSite: 'lax',
  })
}

function clearAndRedirect(request: NextRequest, target: string) {
  const res = NextResponse.redirect(new URL(target, request.url))
  res.cookies.delete('accessToken')
  res.cookies.delete('refreshToken')
  return res
}

function routeWithToken(
  token: string,
  pathname: string,
  request: NextRequest,
  response: NextResponse,
): NextResponse {
  let role: Role | null = null
  try {
    const decoded = jwtDecode<{ role?: string }>(token)
    const upper = decoded.role?.toUpperCase()
    if (upper === 'STUDENT' || upper === 'MANAGER' || upper === 'ADMIN') {
      role = upper
    }
  } catch {
    role = null
  }

  if (!role) {
    if (pathname.startsWith('/dashboard') || pathname.startsWith('/payment')) {
      return clearAndRedirect(request, `/login?redirect=${encodeURIComponent(pathname)}`)
    }
    return response
  }

  // Redirect already signed-in users away from login/register
  if (pathname === '/login' || pathname === '/register') {
    return NextResponse.redirect(new URL(dashboardForRole(role), request.url))
  }

  // Role-gated dashboard sections
  if (pathname === '/dashboard') {
    return NextResponse.redirect(new URL(dashboardForRole(role), request.url))
  }

  if (pathname.startsWith('/dashboard/admin') && role !== 'ADMIN') {
    return NextResponse.redirect(new URL(dashboardForRole(role), request.url))
  }

  if (pathname.startsWith('/dashboard/manager') && role !== 'MANAGER' && role !== 'ADMIN') {
    return NextResponse.redirect(new URL(dashboardForRole(role), request.url))
  }

  if (pathname.startsWith('/dashboard/student') && role !== 'STUDENT' && role !== 'ADMIN') {
    return NextResponse.redirect(new URL(dashboardForRole(role), request.url))
  }

  return response
}

export const proxy = async (request: NextRequest) => {
  const { pathname } = request.nextUrl
  const isProtected = pathname.startsWith('/dashboard') || pathname.startsWith('/payment')

  let token = request.cookies.get('accessToken')?.value
  const refreshToken = request.cookies.get('refreshToken')?.value

  // No refreshToken means fully logged out — ignore stale accessToken
  if (!refreshToken) {
    token = undefined
  }

  // Unauthenticated access to auth pages
  if (!token && !refreshToken && authPages.some((p) => pathname.startsWith(p))) {
    return NextResponse.next()
  }

  // Attempt silent refresh when accessToken is missing/expired and refreshToken exists
  if ((!token || isTokenExpired(token)) && refreshToken) {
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
      const data = await res.json().catch(() => null)
      const newAccessToken = data?.data?.accessToken as string | undefined

      if (res.ok && data?.success && newAccessToken) {
        token = newAccessToken
        const refreshedResponse = NextResponse.next()
        setSessionCookies(refreshedResponse, newAccessToken, refreshToken)
        return routeWithToken(token, pathname, request, refreshedResponse)
      }

      if (isProtected) {
        return clearAndRedirect(request, `/login?redirect=${encodeURIComponent(pathname)}`)
      }
      const next = NextResponse.next()
      next.cookies.delete('accessToken')
      next.cookies.delete('refreshToken')
      return next
    } catch {
      if (isProtected) {
        return clearAndRedirect(request, `/login?redirect=${encodeURIComponent(pathname)}`)
      }
      return NextResponse.next()
    }
  }

  if (!token) {
    if (isProtected) {
      return clearAndRedirect(request, `/login?redirect=${encodeURIComponent(pathname)}`)
    }
    return NextResponse.next()
  }

  return routeWithToken(token, pathname, request, NextResponse.next())
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|images|.*\\..*).*)'],
}
