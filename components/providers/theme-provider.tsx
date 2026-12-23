'use client'

import * as React from 'react'

import { THEME_COOKIE, type Theme } from '@/lib/theme'

interface ThemeContextValue {
  theme: Theme
  setTheme: (theme: Theme) => void
  toggleTheme: () => void
}

const ThemeContext = React.createContext<ThemeContextValue | null>(null)

/**
 * The theme lives in a small cookie so the server can render the right class
 * on <html> on the first request — no flash and no inline <script> shim.
 */
export function ThemeProvider({
  initialTheme,
  children,
}: {
  initialTheme: Theme | null
  children: React.ReactNode
}) {
  const [theme, setThemeState] = React.useState<Theme>(initialTheme ?? 'light')

  React.useEffect(() => {
    if (initialTheme) return
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const next: Theme = prefersDark ? 'dark' : 'light'
    setThemeState(next)
    document.documentElement.classList.toggle('dark', next === 'dark')
  }, [initialTheme])

  const setTheme = React.useCallback((next: Theme) => {
    setThemeState(next)
    document.documentElement.classList.toggle('dark', next === 'dark')
    document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`
  }, [])

  const toggleTheme = React.useCallback(() => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }, [theme, setTheme])

  const value = React.useMemo(
    () => ({ theme, setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme],
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

export function useTheme(): ThemeContextValue {
  const context = React.useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used inside ThemeProvider')
  return context
}
