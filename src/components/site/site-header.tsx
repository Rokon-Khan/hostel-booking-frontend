'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowUpRightIcon, LayoutDashboardIcon, MenuIcon } from 'lucide-react'

import { Brand } from '@/components/shared/brand'
import { ButtonLink } from '@/components/shared/button-link'
import { UserAvatar } from '@/components/shared/user-avatar'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet'
import { dashboardHome } from '@/lib/auth-client'
import { cn } from '@/lib/utils'
import { useAuthStore } from '@/store/useAuthStore'

const links = [
  { href: '/hostels', label: 'Browse hostels' },
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/#dashboards', label: 'Dashboards' },
]

export function SiteHeader() {
  const pathname = usePathname()
  const currentUser = useAuthStore((s) => s.user)
  const [open, setOpen] = React.useState(false)

  React.useEffect(() => setOpen(false), [pathname])

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-8">
          <Brand />
          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {links.map((link) => {
              const active = !link.href.includes('#') && pathname.startsWith(link.href)
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'rounded-full px-3.5 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
                    active && 'bg-secondary text-foreground',
                  )}
                >
                  {link.label}
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          {currentUser ? (
            <>
              <ButtonLink variant="ghost" href="/hostels">
                Find a seat
              </ButtonLink>
              <ButtonLink href={dashboardHome(currentUser.role)}>
                <LayoutDashboardIcon data-icon="inline-start" />
                Dashboard
              </ButtonLink>
              <UserAvatar
                name={currentUser.fullName}
                role={currentUser.role}
                src={currentUser.profilePhoto}
                className="ml-1 size-8"
              />
            </>
          ) : (
            <>
              <ButtonLink variant="ghost" href="/login">
                Sign in
              </ButtonLink>
              <ButtonLink href="/register">
                Create account
                <ArrowUpRightIcon data-icon="inline-end" />
              </ButtonLink>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <ThemeToggle />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Open menu" />}>
              <MenuIcon />
            </SheetTrigger>
            <SheetContent side="right" className="w-[85vw] max-w-xs gap-0 p-0">
              <SheetHeader className="border-b p-5">
                <SheetTitle className="sr-only">Navigation menu</SheetTitle>
                <SheetDescription className="sr-only">
                  Links to browse hostels and open your dashboard.
                </SheetDescription>
                <Brand />
              </SheetHeader>
              <nav aria-label="Mobile" className="flex flex-col gap-1 p-4">
                {links.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="rounded-lg px-3 py-2.5 text-[0.95rem] font-medium text-foreground transition-colors hover:bg-muted"
                  >
                    {link.label}
                  </Link>
                ))}
                <div className="my-3 border-t" />
                {currentUser ? (
                  <>
                    <div className="mb-2 flex items-center gap-3 px-1">
                      <UserAvatar
                        name={currentUser.fullName}
                        role={currentUser.role}
                        src={currentUser.profilePhoto}
                      />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{currentUser.fullName}</p>
                        <p className="truncate text-xs text-muted-foreground">{currentUser.email}</p>
                      </div>
                    </div>
                    <ButtonLink className="w-full" href={dashboardHome(currentUser.role)}>
                      <LayoutDashboardIcon data-icon="inline-start" />
                      Open dashboard
                    </ButtonLink>
                  </>
                ) : (
                  <>
                    <ButtonLink variant="outline" className="w-full" href="/login">
                      Sign in
                    </ButtonLink>
                    <ButtonLink className="mt-2 w-full" href="/register">
                      Create account
                    </ButtonLink>
                  </>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
