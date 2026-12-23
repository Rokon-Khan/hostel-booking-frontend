'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Building2Icon,
  CalendarCheckIcon,
  ClipboardListIcon,
  CreditCardIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MenuIcon,
  ScrollTextIcon,
  SearchIcon,
  ShieldIcon,
  UserRoundIcon,
  UsersIcon,
} from 'lucide-react'

import { signOut, switchDemoRole } from '@/app/actions/auth'
import { useAppStore } from '@/components/providers/app-store'
import { Brand } from '@/components/shared/brand'
import { UserAvatar } from '@/components/shared/user-avatar'
import { ThemeToggle } from '@/components/theme-toggle'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { dashboardHome } from '@/lib/auth-client'
import { roleLabel } from '@/lib/format'
import type { Role } from '@/lib/types'
import { cn } from '@/lib/utils'
import { ButtonLink } from '@/components/shared/button-link'

interface NavItem {
  href: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  exact?: boolean
}

const navByRole: Record<Role, { label: string; items: NavItem[] }[]> = {
  STUDENT: [
    {
      label: 'My stay',
      items: [
        { href: '/dashboard/student', label: 'Overview', icon: LayoutDashboardIcon, exact: true },
        { href: '/dashboard/student/bookings', label: 'My bookings', icon: CalendarCheckIcon },
        { href: '/dashboard/student/payments', label: 'Payments', icon: CreditCardIcon },
        { href: '/dashboard/student/profile', label: 'Profile', icon: UserRoundIcon },
      ],
    },
    {
      label: 'Explore',
      items: [{ href: '/hostels', label: 'Browse hostels', icon: SearchIcon, exact: true }],
    },
  ],
  MANAGER: [
    {
      label: 'Manage',
      items: [
        { href: '/dashboard/manager', label: 'Overview', icon: LayoutDashboardIcon, exact: true },
        { href: '/dashboard/manager/hostels', label: 'My hostels', icon: Building2Icon },
        { href: '/dashboard/manager/bookings', label: 'Applications', icon: ClipboardListIcon },
        { href: '/dashboard/manager/payments', label: 'Payments', icon: CreditCardIcon },
      ],
    },
    {
      label: 'Explore',
      items: [{ href: '/hostels', label: 'Public listings', icon: SearchIcon, exact: true }],
    },
  ],
  ADMIN: [
    {
      label: 'Administration',
      items: [
        { href: '/dashboard/admin', label: 'Overview', icon: LayoutDashboardIcon, exact: true },
        { href: '/dashboard/admin/users', label: 'Users', icon: UsersIcon },
        { href: '/dashboard/admin/bookings', label: 'All bookings', icon: ClipboardListIcon },
        { href: '/dashboard/admin/payments', label: 'Payments', icon: CreditCardIcon },
        { href: '/dashboard/admin/audit-logs', label: 'Audit log', icon: ScrollTextIcon },
      ],
    },
  ],
}

const demoSwitchOptions: Array<{ role: Role; icon: React.ComponentType<{ className?: string }> }> = [
  { role: 'STUDENT', icon: UserRoundIcon },
  { role: 'MANAGER', icon: Building2Icon },
  { role: 'ADMIN', icon: ShieldIcon },
]

function isActive(pathname: string, item: NavItem) {
  if (item.exact) return pathname === item.href
  return pathname === item.href || pathname.startsWith(`${item.href}/`)
}

function SidebarNav({ role }: { role: Role }) {
  const pathname = usePathname()

  return (
    <nav aria-label={`${roleLabel[role]} dashboard`} className="flex flex-1 flex-col gap-6 overflow-y-auto px-3 py-5">
      {navByRole[role].map((group) => (
        <div key={group.label} className="flex flex-col gap-1">
          <p className="px-3 pb-1 text-[0.68rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
            {group.label}
          </p>
          {group.items.map((item) => {
            const Icon = item.icon
            const active = isActive(pathname, item)
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-foreground',
                  active && 'bg-sidebar-accent text-sidebar-accent-foreground shadow-sm',
                )}
              >
                <Icon className="size-4 shrink-0" />
                {item.label}
              </Link>
            )
          })}
        </div>
      ))}
    </nav>
  )
}

function SidebarFooter({ role }: { role: Role }) {
  const { currentUser } = useAppStore()
  const name = currentUser?.name ?? 'Demo user'
  return (
    <div className="border-t border-sidebar-border/70 p-3">
      <div className="flex items-center gap-3 rounded-xl bg-sidebar-accent/50 p-2.5">
        <UserAvatar name={name} role={role} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{name}</p>
          <p className="truncate text-xs text-muted-foreground">{roleLabel[role]} account</p>
        </div>
        <form action={signOut}>
          <Button type="submit" variant="ghost" size="icon-sm" aria-label="Sign out">
            <LogOutIcon />
          </Button>
        </form>
      </div>
      <p className="px-1 pt-2.5 text-[0.7rem] leading-relaxed text-muted-foreground">
        Demo workspace — data lives in memory until the API is connected.
      </p>
    </div>
  )
}

export function DashboardShell({
  role,
  children,
}: {
  role: Role
  children: React.ReactNode
}) {
  const { currentUser } = useAppStore()
  const [mobileOpen, setMobileOpen] = React.useState(false)
  const pathname = usePathname()

  React.useEffect(() => setMobileOpen(false), [pathname])

  const displayName = currentUser?.name ?? roleLabel[role]

  return (
    <div className="min-h-dvh bg-background">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-sidebar-border/70 bg-sidebar lg:flex">
        <div className="flex h-16 items-center border-b border-sidebar-border/70 px-5">
          <Brand href={dashboardHome(role)} />
        </div>
        <SidebarNav role={role} />
        <SidebarFooter role={role} />
      </aside>

      <div className="flex min-h-dvh flex-col lg:pl-64">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-border/70 bg-background/85 px-4 backdrop-blur sm:px-6">
          <div className="flex items-center gap-2">
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Open dashboard menu"
                    className="lg:hidden"
                  />
                }
              >
        <MenuIcon />
       </SheetTrigger>
       <SheetContent side="left" className="w-72 gap-0 p-0">
        <SheetTitle className="sr-only">Dashboard navigation</SheetTitle>
        <SheetDescription className="sr-only">
         Links to every section of your {roleLabel[role].toLowerCase()} dashboard.
        </SheetDescription>
        <div className="flex h-16 items-center border-b border-sidebar-border/70 bg-sidebar px-5">
         <Brand href={dashboardHome(role)} />
        </div>
        <div className="flex h-[calc(100dvh-4rem)] flex-col bg-sidebar">
         <SidebarNav role={role} />
         <SidebarFooter role={role} />
        </div>
       </SheetContent>
      </Sheet>
      <Brand compact className="lg:hidden" href={dashboardHome(role)} />
      <div className="hidden flex-col lg:flex">
       <span className="text-[0.68rem] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
        {roleLabel[role]} dashboard
       </span>
       <span className="text-sm font-medium">Hello, {displayName.split(' ')[0]}</span>
      </div>
     </div>

     <div className="flex items-center gap-1">
      {role === 'STUDENT' && (
       <ButtonLink
        variant="outline"
        size="sm"
        className="hidden rounded-xl sm:inline-flex"
        href="/hostels"
       >
        <SearchIcon data-icon="inline-start" />
        Find a seat
       </ButtonLink>
      )}
            <ThemeToggle />
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <Button variant="ghost" className="h-10 gap-2 rounded-xl px-2 sm:px-2.5" aria-label="Account menu" />
                }
              >
                <UserAvatar name={displayName} role={role} className="size-7" />
                <span className="hidden max-w-32 truncate text-sm font-medium sm:inline">
                  {displayName}
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium text-foreground">{displayName}</span>
                    <span className="text-xs font-normal text-muted-foreground">
                      {currentUser?.email}
                    </span>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>
                {role === 'STUDENT' && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuGroup>
                      <DropdownMenuItem render={<Link href="/dashboard/student/profile" />}>
                        <UserRoundIcon />
                        Edit profile
                      </DropdownMenuItem>
                      <DropdownMenuItem render={<Link href="/dashboard/student/bookings" />}>
                        <CalendarCheckIcon />
                        My bookings
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuLabel>Demo · switch role</DropdownMenuLabel>
                  {demoSwitchOptions.map((option) => {
                    const Icon = option.icon
                    const active = option.role === role
                    return (
                      <DropdownMenuItem
                        key={option.role}
                        disabled={active}
                        onClick={() => switchDemoRole(option.role)}
                      >
                        <Icon />
                        {roleLabel[option.role]} dashboard
                        {active && <span className="ml-auto text-xs text-muted-foreground">current</span>}
                      </DropdownMenuItem>
                    )
                  })}
                </DropdownMenuGroup>
                <DropdownMenuSeparator />
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    variant="destructive"
                    onClick={() => {
                      void signOut()
                    }}
                  >
                    <LogOutIcon />
                    Sign out
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main id="main" className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto w-full max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  )
}
