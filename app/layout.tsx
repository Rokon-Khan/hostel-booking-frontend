import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { cookies } from 'next/headers'
import { Bricolage_Grotesque, Inter } from 'next/font/google'

import { AppStoreProvider } from '@/components/providers/app-store'
import { ThemeProvider } from '@/components/providers/theme-provider'
import { THEME_COOKIE, type Theme } from '@/lib/theme'
import { Toaster } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { getSessionUser } from '@/lib/auth'
import { cn } from '@/lib/utils'

import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' })
const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  variable: '--font-bricolage',
  display: 'swap',
})

export const metadata: Metadata = {
  title: {
    default: 'Thikana — hostel seats for students, without the hassle',
    template: '%s · Thikana',
  },
  description:
    'Browse verified student hostels in Jashore, Khulna and Dhaka, pick a seat, and pay securely once the manager approves your application.',
  generator: 'v0.app',
  icons: {
    icon: [
      { url: '/icon-light-32x32.png', media: '(prefers-color-scheme: light)' },
      { url: '/icon-dark-32x32.png', media: '(prefers-color-scheme: dark)' },
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f8f6f0' },
    { media: '(prefers-color-scheme: dark)', color: '#0f1a17' },
  ],
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const session = await getSessionUser()
  const cookieTheme = (await cookies()).get(THEME_COOKIE)?.value
  const initialTheme: Theme | null =
    cookieTheme === 'dark' || cookieTheme === 'light' ? cookieTheme : null

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(
        'bg-background',
        inter.variable,
        bricolage.variable,
        initialTheme === 'dark' && 'dark',
      )}
    >
      <body className="min-h-dvh bg-background font-sans text-foreground antialiased">
        <ThemeProvider initialTheme={initialTheme}>
          <TooltipProvider>
            <AppStoreProvider key={session?.id ?? 'guest'} initialUserId={session?.id ?? null}>
              {children}
              <Toaster position="top-center" />
            </AppStoreProvider>
          </TooltipProvider>
        </ThemeProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
