'use client'

import * as React from 'react'
import { useAuthStore } from '@/store/useAuthStore'
import type { User } from '@/lib/types'

export function AuthHydrator({
  initialUser,
  children,
}: {
  initialUser: User | null
  children: React.ReactNode
}) {
  const setUser = useAuthStore((s) => s.setUser)

  React.useEffect(() => {
    setUser(initialUser)
  }, [initialUser, setUser])

  return <>{children}</>
}
