'use client'

import * as React from 'react'
import {
  BanIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CircleCheckIcon,
  MoreHorizontalIcon,
  SearchIcon,
  ShieldIcon,
  UserCogIcon,
} from 'lucide-react'

import { PageHeader } from '@/components/dashboard/page-header'
import { useAppStore } from '@/components/providers/app-store'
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
import { managerHostels } from '@/lib/selectors'
import type { Role } from '@/lib/types'

const PAGE_SIZE = 10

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

export default function AdminUsersPage() {
  const { state, currentUser, actions } = useAppStore()
  const [query, setQuery] = React.useState('')
  const [roleFilter, setRoleFilter] = React.useState('all')
  const [statusFilter, setStatusFilter] = React.useState('all')
  const [page, setPage] = React.useState(1)

  if (!currentUser) return null

  const needle = query.trim().toLowerCase()
  const filtered = state.users
    .filter((user) => {
      if (roleFilter !== 'all' && user.role !== roleFilter) return false
      if (statusFilter !== 'all' && user.status !== statusFilter) return false
      if (needle) {
        const haystack = [user.name, user.email, user.university ?? '', user.phone ?? '']
          .join(' ')
          .toLowerCase()
        if (!haystack.includes(needle)) return false
      }
      return true
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  return (
    <>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Users"
        description="Search every account, change roles and block or unblock access. Role and status are re-read on every request, so changes apply immediately."
      />

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-0 flex-1 sm:max-w-xs">
          <SearchIcon
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden
          />
          <label htmlFor="user-search" className="sr-only">
            Search users
          </label>
          <Input
            id="user-search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(1)
            }}
            placeholder="Name, email or university…"
            className="h-9 rounded-xl bg-card pl-9"
          />
        </div>
        <Select
          items={roleFilterItems}
          value={roleFilter}
          onValueChange={(value) => {
            setRoleFilter(value ?? 'all')
            setPage(1)
          }}
        >
          <SelectTrigger className="h-9 w-36 rounded-xl bg-card" aria-label="Filter by role">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {roleFilterItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <Select
          items={statusFilterItems}
          value={statusFilter}
          onValueChange={(value) => {
            setStatusFilter(value ?? 'all')
            setPage(1)
          }}
        >
          <SelectTrigger className="h-9 w-36 rounded-xl bg-card" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {statusFilterItems.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <p className="ml-auto text-sm text-muted-foreground" aria-live="polite">
          {filtered.length} user{filtered.length === 1 ? '' : 's'}
        </p>
      </div>

      <div className="mt-4 rounded-2xl bg-card ring-1 ring-foreground/10">
        {rows.length === 0 ? (
          <Empty className="py-14">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <SearchIcon />
              </EmptyMedia>
              <EmptyTitle className="font-display text-lg">No users match</EmptyTitle>
              <EmptyDescription>Try a different search, role or status filter.</EmptyDescription>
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
                {rows.map((user) => {
                  const isSelf = user.id === currentUser.id
                  const managed = managerHostels(state, user.id).length
                  return (
                    <TableRow key={user.id}>
                      <TableCell className="pl-5">
                        <div className="flex items-center gap-3">
                          <UserAvatar name={user.name} role={user.role} className="size-9" />
                          <div className="min-w-0">
                            <p className="font-medium">
                              {user.name}
                              {isSelf && (
                                <span className="ml-2 rounded-full bg-secondary px-2 py-0.5 text-[0.65rem] font-medium text-secondary-foreground">
                                  you
                                </span>
                              )}
                            </p>
                            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col items-start gap-1">
                          <StatusBadge status={user.role} kind="role" />
                          {user.role === 'MANAGER' && (
                            <span className="text-xs text-muted-foreground">
                              {managed} hostel{managed === 1 ? '' : 's'}
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={user.status} kind="user" />
                      </TableCell>
                      <TableCell className="text-sm whitespace-nowrap text-muted-foreground">
                        {formatDate(user.createdAt)}
                      </TableCell>
                      <TableCell className="pr-5 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger
                            render={
                              <Button
                                variant="ghost"
                                size="icon-sm"
                                aria-label={`Actions for ${user.name}`}
                              />
                            }
                          >
                            <MoreHorizontalIcon />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-56">
                            <DropdownMenuGroup>
                              <DropdownMenuLabel>Change role</DropdownMenuLabel>
                              {roleTargets.map((role) => (
                                <DropdownMenuItem
                                  key={role}
                                  disabled={isSelf || user.role === role}
                                  onClick={() => actions.changeUserRole(user.id, role)}
                                >
                                  <UserCogIcon />
                                  Make {roleLabel[role].toLowerCase()}
                                  {user.role === role && (
                                    <span className="ml-auto text-xs text-muted-foreground">current</span>
                                  )}
                                </DropdownMenuItem>
                              ))}
                            </DropdownMenuGroup>
                            <DropdownMenuSeparator />
                            <DropdownMenuGroup>
                              {user.status === 'ACTIVE' ? (
                                <DropdownMenuItem
                                  variant="destructive"
                                  disabled={isSelf}
                                  onClick={() => actions.setUserStatus(user.id, 'BLOCKED')}
                                >
                                  <BanIcon />
                                  Block user
                                </DropdownMenuItem>
                              ) : (
                                <DropdownMenuItem
                                  onClick={() => actions.setUserStatus(user.id, 'ACTIVE')}
                                >
                                  <CircleCheckIcon />
                                  Unblock user
                                </DropdownMenuItem>
                              )}
                              {user.role === 'ADMIN' && (
                                <DropdownMenuItem disabled>
                                  <ShieldIcon />
                                  Admin protections apply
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

        {filtered.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 px-5 py-3">
            <p className="text-xs text-muted-foreground">
              Showing {(currentPage - 1) * PAGE_SIZE + 1}–
              {Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}
            </p>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Previous page"
                disabled={currentPage === 1}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
              >
                <ChevronLeftIcon />
              </Button>
              <span className="px-2 text-sm tabular-nums">
                {currentPage} / {totalPages}
              </span>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Next page"
                disabled={currentPage === totalPages}
                onClick={() => setPage((value) => Math.min(totalPages, value + 1))}
              >
                <ChevronRightIcon />
              </Button>
            </div>
          </div>
        )}
      </div>

      <p className="mt-3 text-xs text-muted-foreground">
        Guard rails: an admin cannot change their own role or block themselves, and a manager who
        still has hostels cannot be demoted until those hostels are reassigned or deleted.
      </p>
    </>
  )
}
