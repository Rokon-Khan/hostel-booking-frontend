'use client'

import * as React from 'react'

/**
 * True only after the first client render. Use it for text derived from the
 * current clock (countdowns, "due at" timestamps) so SSR HTML and the first
 * client render always agree.
 */
export function useMounted(): boolean {
  const [mounted, setMounted] = React.useState(false)
  React.useEffect(() => setMounted(true), [])
  return mounted
}
