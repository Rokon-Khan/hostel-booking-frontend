import { ArrowRightIcon, Building2Icon, CheckIcon, GraduationCapIcon, ShieldIcon } from 'lucide-react'

import { ButtonLink } from '@/components/shared/button-link'

const roles = [
  {
    role: 'STUDENT',
    href: '/login?redirect=/dashboard/student',
    icon: GraduationCapIcon,
    title: 'For students',
    copy: 'Find a hostel, apply for a seat and follow every step of your stay.',
    points: ['Live seat map & availability', '48-hour payment countdown', 'Booking history and PDF invoices'],
    cta: 'Student sign in',
  },
  {
    role: 'MANAGER',
    href: '/login?redirect=/dashboard/manager',
    icon: Building2Icon,
    title: 'For hostel managers',
    copy: 'Run your hostels, rooms and seats from one place and answer applications fast.',
    points: ['Rooms & seats editor', 'Approve, reject, complete', 'Revenue and occupancy insights'],
    cta: 'Manager sign in',
  },
  {
    role: 'ADMIN',
    href: '/login?redirect=/dashboard/admin',
    icon: ShieldIcon,
    title: 'For admins',
    copy: 'Keep the marketplace healthy: users, roles, payments, refunds and a full audit trail.',
    points: ['Users, roles & blocking', 'Every booking and payment', 'Stripe refunds with audit log'],
    cta: 'Admin sign in',
  },
]

export function RoleDashboards() {
  return (
    <section id="dashboards" className="scroll-mt-20 py-6 sm:py-10">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="rounded-[2rem] bg-primary p-6 text-primary-foreground sm:p-10 lg:p-12">
          <div className="flex max-w-2xl flex-col gap-3">
            <p className="text-xs font-semibold tracking-[0.16em] text-primary-foreground/70 uppercase">
              Role-based dashboards
            </p>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              One system. Three dashboards, each locked to its role.
            </h2>
            <p className="text-primary-foreground/80">
              Students apply, managers decide, admins oversee. Every request is authenticated with
              httpOnly JWT tokens and re-checked against the database.
            </p>
          </div>

          <div className="mt-9 grid gap-4 lg:grid-cols-3">
            {roles.map((item) => {
              const Icon = item.icon
              return (
                <div
                  key={item.role}
                  className="flex flex-col gap-4 rounded-2xl bg-primary-foreground/[0.07] p-5 ring-1 ring-primary-foreground/15"
                >
                  <span className="grid size-10 place-items-center rounded-xl bg-primary-foreground/12">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-display text-xl font-semibold">{item.title}</h3>
                    <p className="text-sm/relaxed text-primary-foreground/80">{item.copy}</p>
                  </div>
                  <ul className="flex flex-col gap-1.5 text-sm">
                    {item.points.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <CheckIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
                        <span className="text-primary-foreground/90">{point}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-2">
                    <ButtonLink variant="secondary" className="h-9 w-full rounded-xl" href={item.href}>
                      {item.cta}
                      <ArrowRightIcon data-icon="inline-end" />
                    </ButtonLink>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
