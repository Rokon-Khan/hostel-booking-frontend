'use client'

import * as React from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Building2Icon, ExternalLinkIcon, MoreHorizontalIcon, PencilIcon, PlusIcon, Trash2Icon } from 'lucide-react'

import { HostelFormDialog } from '@/components/dashboard/hostel-form-dialog'
import { PageHeader } from '@/components/dashboard/page-header'
import { useAppStore } from '@/components/providers/app-store'
import { ButtonLink } from '@/components/shared/button-link'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Switch } from '@/components/ui/switch'
import { formatTaka, genderLabel } from '@/lib/format'
import { hostelMinRent, hostelOccupancy, managerHostels } from '@/lib/selectors'
import type { Hostel } from '@/lib/types'
import { cn } from '@/lib/utils'

export default function ManagerHostelsPage() {
  const { state, currentUser, actions } = useAppStore()
  const [formOpen, setFormOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Hostel | null>(null)
  const [deleteTarget, setDeleteTarget] = React.useState<Hostel | null>(null)

  if (!currentUser) return null

  const hostels = managerHostels(state, currentUser.id).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  )

  const openCreate = () => {
    setEditing(null)
    setFormOpen(true)
  }

  const openEdit = (hostel: Hostel) => {
    setEditing(hostel)
    setFormOpen(true)
  }

  return (
    <>
      <PageHeader
        eyebrow="Manager dashboard"
        title="My hostels"
        description="Publish listings, keep descriptions accurate and jump into rooms and seats to manage availability."
        actions={
          <Button className="rounded-xl" onClick={openCreate}>
            <PlusIcon data-icon="inline-start" />
            Add hostel
          </Button>
        }
      />

      {hostels.length === 0 ? (
        <Empty className="border border-dashed border-border bg-card/50 py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <Building2Icon />
            </EmptyMedia>
            <EmptyTitle className="font-display text-lg">No hostels yet</EmptyTitle>
            <EmptyDescription>
              Create your first hostel, add rooms and seats, then publish it to start receiving
              applications.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button onClick={openCreate}>
              <PlusIcon data-icon="inline-start" />
              Add your first hostel
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {hostels.map((hostel) => {
            const occupancy = hostelOccupancy(state, hostel.id)
            const rent = hostelMinRent(state, hostel.id)
            const roomCount = state.rooms.filter(
              (room) => room.hostelId === hostel.id && !room.deletedAt,
            ).length

            return (
              <article
                key={hostel.id}
                className="flex flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10"
              >
                <div className="relative aspect-[16/9] bg-muted">
                  {hostel.imageUrl && (
                    <Image
                      src={hostel.imageUrl}
                      alt=""
                      fill
                      sizes="(min-width: 1280px) 380px, (min-width: 768px) 50vw, 100vw"
                      className={cn('object-cover', !hostel.isPublished && 'opacity-80 saturate-50')}
                    />
                  )}
                  <div className="absolute top-3 left-3 flex items-center gap-2">
                    <span
                      className={cn(
                        'inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold shadow-sm backdrop-blur',
                        hostel.genderType === 'MALE'
                          ? 'bg-primary/90 text-primary-foreground'
                          : 'bg-saffron/95 text-saffron-foreground',
                      )}
                    >
                      {genderLabel[hostel.genderType]}
                    </span>
                    {!hostel.isPublished && (
                      <span className="inline-flex items-center rounded-full bg-background/90 px-2.5 py-1 text-xs font-semibold text-foreground shadow-sm backdrop-blur">
                        Draft
                      </span>
                    )}
                  </div>
                  <div className="absolute top-2 right-2">
                    <DropdownMenu>
                      <DropdownMenuTrigger
                        render={
                          <Button
                            variant="secondary"
                            size="icon-sm"
                            aria-label={`More actions for ${hostel.name}`}
                            className="bg-background/90 shadow-sm backdrop-blur"
                          />
                        }
                      >
                        <MoreHorizontalIcon />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-52">
                        <DropdownMenuGroup>
                          <DropdownMenuItem onClick={() => openEdit(hostel)}>
                            <PencilIcon />
                            Edit details
                          </DropdownMenuItem>
                          <DropdownMenuItem render={<Link href={`/hostels/${hostel.id}`} />}>
                            <ExternalLinkIcon />
                            View public page
                          </DropdownMenuItem>
                        </DropdownMenuGroup>
                        <DropdownMenuSeparator />
                        <DropdownMenuGroup>
                          <DropdownMenuItem variant="destructive" onClick={() => setDeleteTarget(hostel)}>
                            <Trash2Icon />
                            Delete hostel
                          </DropdownMenuItem>
                        </DropdownMenuGroup>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>

                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div>
                    <h2 className="font-display text-lg leading-snug font-semibold">
                      <Link
                        href={`/dashboard/manager/hostels/${hostel.id}`}
                        className="hover:text-primary"
                      >
                        {hostel.name}
                      </Link>
                    </h2>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {hostel.area}, {hostel.city}
                    </p>
                  </div>

                  <dl className="grid grid-cols-3 gap-2 rounded-xl bg-muted/50 p-3 text-center">
                    <div>
                      <dt className="text-[0.68rem] text-muted-foreground">Rooms</dt>
                      <dd className="font-display text-lg leading-tight font-semibold">{roomCount}</dd>
                    </div>
                    <div>
                      <dt className="text-[0.68rem] text-muted-foreground">Filled seats</dt>
                      <dd className="font-display text-lg leading-tight font-semibold">
                        {occupancy.occupied + occupancy.held}
                        <span className="text-xs font-normal text-muted-foreground">
                          /{occupancy.totalSeats}
                        </span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[0.68rem] text-muted-foreground">From</dt>
                      <dd className="font-display text-lg leading-tight font-semibold">
                        {rent ? formatTaka(rent) : '—'}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/70 pt-3">
                    <label htmlFor={`publish-${hostel.id}`} className="flex items-center gap-2 text-sm">
                      <Switch
                        id={`publish-${hostel.id}`}
                        checked={hostel.isPublished}
                        onCheckedChange={(checked) => actions.setHostelPublished(hostel.id, checked)}
                      />
                      <span className={hostel.isPublished ? 'font-medium' : 'text-muted-foreground'}>
                        {hostel.isPublished ? 'Published' : 'Draft'}
                      </span>
                    </label>
                    <ButtonLink
                      size="sm"
                      variant="outline"
                      className="rounded-lg"
                      href={`/dashboard/manager/hostels/${hostel.id}`}
                    >
                      Rooms &amp; seats
                    </ButtonLink>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <HostelFormDialog open={formOpen} onOpenChange={setFormOpen} hostel={editing} />

      <AlertDialog open={deleteTarget !== null} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleteTarget?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This is a soft delete — the hostel disappears from search and your dashboard. It is
              blocked while the hostel still has active bookings (the API answers 409).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep hostel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteTarget) actions.deleteHostel(deleteTarget.id)
                setDeleteTarget(null)
              }}
            >
              Delete hostel
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
