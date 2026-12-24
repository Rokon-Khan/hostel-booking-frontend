'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import {
  BanIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CircleCheckIcon,
  MoreHorizontalIcon,
  SearchIcon,
  UserCogIcon,
} from 'lucide-react'
import { toast } from 'sonner'

import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/shared/status-badge'
import { UserAvatar } from '@/components/shared/user-avatar'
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
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '@/components/ui/empty'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { formatDate, roleLabel } from '@/lib/format'
import type { PaginationMeta, Role, User } from '@/lib/types'
import { changeUserRole, changeUserStatus } from '@/service/adminService'
import { useAuthStore } from '@/store/useAuthStore'

const roleFilterItems = [
  { value: 'all', label: 'All roles' },
  { value: 'STUDENT', label: 'Students' },
  { value: 'MANAGER', label: 'Managers' },
  { value: 'ADMIN', label: 'Admins' },
]

const statusFilterItems = [
  { value: 'all', label: 'Any status' },
  { value: 'ACTIVE', label: 'Active' },
  { value: 'BLOCKED', label: 'Blocked' },
]

const roleTargets: Role[] = ['STUDENT', 'MANAGER', 'ADMIN']

export function AdminUsersClient({
  users,
  meta,
  initialSearch,
  initialRole,
  initialStatus,
}: {
  users: User[]
  meta: PaginationMeta
  initialSearch: string
  initialRole: string
  initialStatus: string
}) {
  const router = useRouter()
  const currentUser = useAuthStore((s) => s.user)
  const [search, setSearch] = React.useState(initialSearch)
  const [roleFilter, setRoleFilter] = React.useState(initialRole)
  const [statusFilter, setStatusFilter] = React.useState(initialStatus)
  const [page, setPage] = React.useState(meta.page)

  const isFirst = React.useRef(true)
  React.useEffect(() => {
    if (isFirst.current) {
      isFirst.current = false
      return
    }
    const params = new URLSearchParams()
    if (search.trim()) params.set('search', search.trim())
    if (roleFilter !== 'all') params.set('role', roleFilter)
    if (statusFilter !== 'all') params.set('status', statusFilter)
    if (page > 1) params.set('page', String(page))
    const q = params.toString()
    const timer = window.setTimeout(() => {
      router.replace(q ? `/dashboard/admin/users?${q}` : '/dashboard/admin/users')
    }, 250)
    return () => window.clearTimeout(timer)
  }, [router, search, roleFilter, statusFilter, page])

  const handleRole = async (userId: string, role: Role) => {
    const res = await changeUserRole(userId, role)
    if (res.success) {
      toast.success(`Role updated to ${roleLabel[role]}.`)
      router.refresh()
    } else {
      toast.error(res.message || 'Could not change role.')
    }
  }

  const handleStatus = async (userId: string, status: 'ACTIVE' | 'BLOCKED') => {
    const res = await changeUserStatus(userId, status)
    if (res.success) {
      toast.success(status === 'BLOCKED' ? 'User blocked & open sessions expired.' : 'User unblocked.')
      router.refresh()
    } else {
      toast.error(res.message || 'Could not change status.')
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Users"
        description="Search accounts, promote students to managers/admins, and block or unblock access. Changes take effect immediately on every API call."
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1) }}
            placeholder="Name, email or university…"
            className="h-9 rounded-xl bg-card pl-9"
          />
        </div>
        <Select items={roleFilterItems} value={roleFilter} onValueChange={(v) => { setRoleFilter(v ?? 'all'); setPage(1) }}>
          <SelectTrigger className="h-9 w-36 rounded-xl bg-card"><SelectValue /></SelectTrigger>
          <SelectContent><SelectGroup>{roleFilterItems.map((i) => <SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>)}</SelectGroup></SelectContent>
        </Select>
        <Select items={statusFilterItems} value={statusFilter} onValueChange={(v) => { setStatusFilter(v ?? 'all'); setPage(1) }}>
          <SelectTrigger className="h-9 w-36 rounded-xl bg-card"><SelectValue /></SelectTrigger>
          <SelectContent><SelectGroup>{statusFilterItems.map((i) => <SelectItem key={i.value} value={i.value}>{i.label}</SelectItem>)}</SelectGroup></SelectContent>
        </Select>
        <p className="ml-auto text-sm text-muted-foreground">{meta.total} users</p>
      </div>

      <div className="mt-4 rounded-2xl bg-card ring-1 ring-foreground/10">
        {users.length === 0 ? (
          <Empty className="py-14">
            <EmptyHeader>
              <EmptyMedia variant="icon"><SearchIcon /></EmptyMedia>
              <EmptyTitle className="font-display text-lg">No users match</EmptyTitle>
              <EmptyDescription>Try another search or filter.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-5">User</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="pr-5 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => {
                  const isSelf = u.id === currentUser?.id
                  const hostelCount = u._count?.managedHostels ?? 0
                  return (
                    <TableRow key={u.id}>
                      <TableCell className="pl-5">
                        <div className="flex items-center gap-3">
                          <UserAvatar name={u.fullName} role={u.role} src={u.profilePhoto} className="size-9" />
                          <div className="min-w-0">
                            <p className="font-medium">
                              {u.fullName}
                              {isSelf && <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-[0.65rem]">you</span>}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">{u.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col items-start gap-1">
                          <StatusBadge status={u.role} kind="role" />
                          {u.role === 'MANAGER' && (
                            <span className="text-xs text-muted-foreground">{hostelCount} hostel{hostelCount === 1 ? '' : 's'}</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell><StatusBadge status={u.status} kind="user" /></TableCell>
                      <TableCell className="text-sm text-muted-foreground whitespace-nowrap">{formatDate(u.createdAt)}</TableCell>
                      <TableCell className="pr-5 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" />}>
                            <MoreHorizontalIcon />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56">
                            <DropdownMenuGroup>
                              <DropdownMenuLabel>Change role</DropdownMenuLabel>
                              {roleTargets.map((r) => (
                                <DropdownMenuItem
                                  key={r}
                                  disabled={isSelf || u.role === r}
                                  onClick={() => handleRole(u.id, r)}
                                >
                                  <UserCogIcon /> Make {roleLabel[r].toLowerCase()}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuGroup>
                            <DropdownMenuSeparator />
                            <DropdownMenuGroup>
                              {u.status === 'ACTIVE' ? (
                                <DropdownMenuItem variant="destructive" disabled={isSelf} onClick={() => handleStatus(u.id, 'BLOCKED')}>
                                  <BanIcon /> Block user
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem onClick={() => handleStatus(u.id, 'ACTIVE')}>
                                  <CircleCheckIcon /> Unblock user
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuGroup>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        )}

        {meta.total > 0 && (
          <div className="flex items-center justify-between border-t border-border/70 px-5 py-3">
            <p className="text-xs text-muted-foreground">
              Page {meta.page} of {meta.totalPages} ({meta.total} total)
            </p>
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="icon-sm" disabled={!meta.hasPrevPage} onClick={() => setPage((p) => Math.max(1, p - 1))}>
                <ChevronLeftIcon />
              </Button>
              <Button variant="ghost" size="icon-sm" disabled={!meta.hasNextPage} onClick={() => setPage((p) => p + 1)}>
                <ChevronRightIcon />
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  )
}
