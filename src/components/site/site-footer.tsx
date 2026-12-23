import Link from 'next/link'

import { Brand } from '@/components/shared/brand'

const columns = [
  {
    title: 'Explore',
    links: [
      { href: '/hostels', label: 'Browse hostels' },
      { href: '/#how-it-works', label: 'How booking works' },
      { href: '/#dashboards', label: 'Dashboards' },
      { href: '/register', label: 'Create an account' },
    ],
  },
  {
    title: 'Dashboards',
    links: [
      { href: '/dashboard/student', label: 'Student dashboard' },
      { href: '/dashboard/manager', label: 'Manager dashboard' },
      { href: '/dashboard/admin', label: 'Admin dashboard' },
    ],
  },
]

export function SiteFooter() {
  return (
    <footer className="border-t border-border/70 bg-secondary/40">
      <div className="mx-auto grid w-full max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex max-w-sm flex-col gap-4">
          <Brand />
          <p className="text-sm/relaxed text-muted-foreground">
            Student housing in Jashore, Khulna and Dhaka — search by seat, apply in a minute,
            and pay only after the hostel manager approves you.
          </p>
        </div>
        {columns.map((column) => (
          <div key={column.title} className="flex flex-col gap-3">
            <p className="font-display text-sm font-semibold tracking-wide text-foreground uppercase">
              {column.title}
            </p>
            <ul className="flex flex-col gap-2">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-border/70">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-1 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {new Date().getFullYear()} Thikana. Built for students who deserve a better move-in day.</p>
          <p>Frontend demo — running on mock data until the API is wired up.</p>
        </div>
      </div>
    </footer>
  )
}
