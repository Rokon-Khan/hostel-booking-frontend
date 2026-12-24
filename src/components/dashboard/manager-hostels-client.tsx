'use client'

import * as React from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  Building2Icon,
  ExternalLinkIcon,
  MoreHorizontalIcon,
  PencilIcon,
  PlusIcon,
  Trash2Icon,
} from 'lucide-react'
import { toast } from 'sonner'

import { HostelFormDialog } from '@/components/dashboard/hostel-form-dialog'
import { PageHeader } from '@/components/dashboard/page-header'
import {
  DashboardPagination,
  DashboardTableToolbar,
} from '@/components/dashboard/table-controls'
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
import { cityOptions, formatTaka, genderLabel, safeImageUrl } from '@/lib/format'
import type { Hostel, PaginationMeta } from '@/lib/types'
import { cn } from '@/lib/utils'
import { deleteHostel, updateHostel } from '@/service/hostelService'

const hostelFilters = [
  {
    paramKey: 'city',
    label: 'Filter by city',
    options: [
      { value: 'all', label: 'All cities' },
      ...cityOptions.map((c) => ({ value: c, label: c })),
    ],
  },
  {
    paramKey: 'gender',
    label: 'Filter by gender',
    options: [
      { value: 'all', label: 'Any type' },
      { value: 'MALE', label: 'Boys' },
      { value: 'FEMALE', label: 'Girls' },
    ],
    className: 'h-9 w-32 rounded-xl bg-card',
  },
  {
    paramKey: 'isPublished',
    label: 'Filter by status',
    options: [
      { value: 'all', label: 'Any status' },
      { value: 'true', label: 'Published' },
      { value: 'false', label: 'Draft' },
    ],
    className: 'h-9 w-36 rounded-xl bg-card',
  },
]

export function ManagerHostelsClient({
  hostels,
  meta,
  basePath = '/dashboard/manager/hostels',
  eyebrow = 'Manager dashboard',
  title = 'My hostels',
  description = 'Upload cover photos to Cloudinary, manage rooms and seats, and publish listings.',
}: {
  hostels: Hostel[]
  meta: PaginationMeta
  basePath?: string
  eyebrow?: string
  title?: string
  description?: string
}) {
  const router = useRouter()
  const [formOpen, setFormOpen] = React.useState(false)
  const [editing, setEditing] = React.useState<Hostel | null>(null)
  const [deleteTarget, setDeleteTarget] = React.useState<Hostel | null>(null)

  const togglePublish = async (hostel: Hostel, checked: boolean) => {
    const res = await updateHostel(hostel.id, { isPublished: checked })
    if (res.success) {
      toast.success(checked ? 'Hostel published!' : 'Hostel moved to drafts.')
      router.refresh()
    } else {
      toast.error(res.message || 'Could not update publish status.')
    }
  }

  const confirmDelete = async () => {
    if (!deleteTarget) return
    const res = await deleteHostel(deleteTarget.id)
    setDeleteTarget(null)
    if (res.success) {
      toast.success('Hostel deleted.')
      router.refresh()
    } else {
      toast.error(res.message || 'Cannot delete hostel with active bookings.')
    }
  }

  return (
    <>
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        actions={
          <Button
            className="rounded-xl"
            onClick={() => {
              setEditing(null)
              setFormOpen(true)
            }}
          >
            <PlusIcon data-icon="inline-start" />
            Add hostel
          </Button>
        }
      />

      <React.Suspense fallback={null}>
        <DashboardTableToolbar
          searchPlaceholder="Hostel name, area, city or manager…"
          filters={hostelFilters}
          totalCount={meta.total}
          itemLabel={meta.total === 1 ? 'hostel' : 'hostels'}
        />
      </React.Suspense>

      {hostels.length === 0 ? (
        <Empty className="border border-dashed border-border bg-card/50 py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon"><Building2Icon /></EmptyMedia>
            <EmptyTitle className="font-display text-lg">No hostels found</EmptyTitle>
            <EmptyDescription>Try clearing filters or create a new hostel listing.</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button onClick={() => { setEditing(null); setFormOpen(true) }}>
              <PlusIcon data-icon="inline-start" />
              Add hostel
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {hostels.map((hostel) => {
              const img = safeImageUrl(hostel.imageUrl)
              const filled = (hostel.occupiedSeats ?? 0) + (hostel.heldSeats ?? 0)
              return (
                <article key={hostel.id} className="flex flex-col overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/10">
                  <div className="relative aspect-[16/9] bg-muted">
                    {img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={img}
                        alt=""
                        className={cn('size-full object-cover', !hostel.isPublished && 'opacity-80 saturate-50')}
                      />
                    ) : (
                      <div className="grid-paper flex size-full items-center justify-center text-xs text-muted-foreground">
                        No cover photo yet — click Edit to upload
                      </div>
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
                        <span className="inline-flex items-center rounded-full bg-background/90 px-2.5 py-1 text-xs font-semibold shadow-sm backdrop-blur">
                          Draft
                        </span>
                      )}
                    </div>
                    <div className="absolute top-2 right-2">
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button variant="secondary" size="icon-sm" className="bg-background/90 shadow-sm backdrop-blur" />
                          }
                        >
                          <MoreHorizontalIcon />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-52">
                          <DropdownMenuGroup>
                            <DropdownMenuItem onClick={() => { setEditing(hostel); setFormOpen(true) }}>
                              <PencilIcon /> Edit details &amp; photo
                            </DropdownMenuItem>
                            <DropdownMenuItem render={<Link href={`/hostels/${hostel.id}`} />}>
                              <ExternalLinkIcon /> View public page
                            </DropdownMenuItem>
                          </DropdownMenuGroup>
                          <DropdownMenuSeparator />
                          <DropdownMenuGroup>
                            <DropdownMenuItem variant="destructive" onClick={() => setDeleteTarget(hostel)}>
                              <Trash2Icon /> Delete hostel
                            </DropdownMenuItem>
                          </DropdownMenuGroup>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col gap-3 p-4">
                    <div>
                      <h2 className="font-display text-lg leading-snug font-semibold">
                        <Link href={`${basePath}/${hostel.id}`} className="hover:text-primary">
                          {hostel.name}
                        </Link>
                      </h2>
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {hostel.area}, {hostel.city}
                        {hostel.manager?.fullName && basePath.includes('/admin/')
                          ? ` · ${hostel.manager.fullName}`
                          : ''}
                      </p>
                    </div>

                    <dl className="grid grid-cols-3 gap-2 rounded-xl bg-muted/50 p-3 text-center">
                      <div>
                        <dt className="text-[0.68rem] text-muted-foreground">Rooms</dt>
                        <dd className="font-display text-lg leading-tight font-semibold">{hostel.roomCount ?? 0}</dd>
                      </div>
                      <div>
                        <dt className="text-[0.68rem] text-muted-foreground">Filled seats</dt>
                        <dd className="font-display text-lg leading-tight font-semibold">
                          {filled}
                          <span className="text-xs font-normal text-muted-foreground">/{hostel.totalSeats ?? 0}</span>
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[0.68rem] text-muted-foreground">From</dt>
                        <dd className="font-display text-lg leading-tight font-semibold">
                          {hostel.minRent ? formatTaka(hostel.minRent) : '—'}
                        </dd>
                      </div>
                    </dl>

                    <div className="mt-auto flex items-center justify-between gap-3 border-t border-border/70 pt-3">
                      <label htmlFor={`publish-${hostel.id}`} className="flex items-center gap-2 text-sm">
                        <Switch
                          id={`publish-${hostel.id}`}
                          checked={hostel.isPublished}
                          onCheckedChange={(checked) => togglePublish(hostel, checked)}
                        />
                        <span className={hostel.isPublished ? 'font-medium' : 'text-muted-foreground'}>
                          {hostel.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </label>
                      <ButtonLink size="sm" variant="outline" className="rounded-lg" href={`${basePath}/${hostel.id}`}>
                        Rooms &amp; seats
                      </ButtonLink>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>

          <div className="mt-5 rounded-2xl bg-card ring-1 ring-foreground/10">
            <React.Suspense fallback={null}>
              <DashboardPagination meta={meta} />
            </React.Suspense>
          </div>
        </>
      )}

      <HostelFormDialog open={formOpen} onOpenChange={setFormOpen} hostel={editing} onSuccess={() => router.refresh()} />

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {deleteTarget?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              Soft-deletes the hostel. Blocked with 409 if any active bookings exist.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep hostel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete hostel</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
