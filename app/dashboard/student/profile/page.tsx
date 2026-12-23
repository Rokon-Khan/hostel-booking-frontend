'use client'

import * as React from 'react'
import { toast } from 'sonner'
import { KeyRoundIcon, ShieldCheckIcon } from 'lucide-react'

import { PageHeader } from '@/components/dashboard/page-header'
import { useAppStore } from '@/components/providers/app-store'
import { StatusBadge } from '@/components/shared/status-badge'
import { UserAvatar } from '@/components/shared/user-avatar'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { formatDate } from '@/lib/format'
import type { Gender } from '@/lib/types'

const genderItems = [
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
]

export default function StudentProfilePage() {
  const { currentUser, actions } = useAppStore()
  const uid = currentUser?.id

  const [name, setName] = React.useState(currentUser?.name ?? '')
  const [phone, setPhone] = React.useState(currentUser?.phone ?? '')
  const [university, setUniversity] = React.useState(currentUser?.university ?? '')
  const [gender, setGender] = React.useState<string>(currentUser?.gender ?? '')

  if (!currentUser) return null

  const dirty =
    name !== currentUser.name ||
    phone !== (currentUser.phone ?? '') ||
    university !== (currentUser.university ?? '') ||
    gender !== (currentUser.gender ?? '')

  const saveProfile = (event: React.FormEvent) => {
    event.preventDefault()
    actions.updateProfile({
      name,
      phone,
      university,
      gender: (gender || null) as Gender | null,
    })
  }

  const changePassword = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const next = String(data.get('newPassword') ?? '')
    const confirm = String(data.get('confirmPassword') ?? '')
    if (next.length < 8) {
      toast.error('New password must be at least 8 characters.')
      return
    }
    if (next !== confirm) {
      toast.error('The new passwords do not match.')
      return
    }
    form.reset()
    toast.success('Password updated', {
      description: 'In production this calls PATCH /users/me/password and revokes other sessions.',
    })
  }

  return (
    <>
      <PageHeader
        eyebrow="Student dashboard"
        title="Your profile"
        description="Managers see these details when they review your application, and your gender decides which hostels accept you."
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <form onSubmit={saveProfile} className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
          <h2 className="font-display text-lg font-semibold">Personal details</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Keep this up to date so managers can verify you quickly.
          </p>

          <FieldGroup className="mt-5">
            <Field>
              <FieldLabel htmlFor="profile-name">Full name</FieldLabel>
              <Input
                id="profile-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                autoComplete="name"
                className="h-10 rounded-xl"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="profile-email">Email address</FieldLabel>
              <Input
                id="profile-email"
                value={currentUser.email}
                disabled
                className="h-10 rounded-xl"
              />
              <FieldDescription>Your email is used for sign-in and cannot be changed here.</FieldDescription>
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="profile-phone">Phone</FieldLabel>
                <Input
                  id="profile-phone"
                  value={phone}
                  onChange={(event) => setPhone(event.target.value)}
                  placeholder="+880 1XXX XXX XXX"
                  autoComplete="tel"
                  className="h-10 rounded-xl"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="profile-gender">Gender</FieldLabel>
                <Select
                  items={genderItems}
                  value={gender || null}
                  onValueChange={(value) => setGender(value ?? '')}
                >
                  <SelectTrigger id="profile-gender" className="h-10 w-full rounded-xl">
                    <SelectValue placeholder="Select gender" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {genderItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FieldDescription>Hostel listings are single-gender.</FieldDescription>
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="profile-university">University / college</FieldLabel>
              <Input
                id="profile-university"
                value={university}
                onChange={(event) => setUniversity(event.target.value)}
                placeholder="e.g. Jashore University of Science & Technology"
                className="h-10 rounded-xl"
              />
            </Field>
          </FieldGroup>

          <div className="mt-5 flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              disabled={!dirty}
              onClick={() => {
                setName(currentUser.name)
                setPhone(currentUser.phone ?? '')
                setUniversity(currentUser.university ?? '')
                setGender(currentUser.gender ?? '')
              }}
            >
              Reset
            </Button>
            <Button type="submit" disabled={!dirty} className="rounded-xl">
              Save changes
            </Button>
          </div>
        </form>

        <div className="flex flex-col gap-5">
          <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
            <div className="flex items-center gap-3">
              <UserAvatar name={currentUser.name} role={currentUser.role} className="size-12" />
              <div className="min-w-0">
                <p className="truncate font-display text-lg font-semibold">{currentUser.name}</p>
                <p className="truncate text-xs text-muted-foreground">{currentUser.email}</p>
              </div>
            </div>
            <dl className="mt-4 flex flex-col gap-2.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Role</dt>
                <dd>
                  <StatusBadge status={currentUser.role} kind="role" />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Account status</dt>
                <dd>
                  <StatusBadge status={currentUser.status} kind="user" />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Member since</dt>
                <dd className="font-medium">{formatDate(currentUser.createdAt)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Account ID</dt>
                <dd className="font-mono text-xs text-muted-foreground">{uid}</dd>
              </div>
            </dl>
          </section>

          <form onSubmit={changePassword} className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
            <h2 className="flex items-center gap-2 font-display text-lg font-semibold">
              <KeyRoundIcon className="size-4 text-primary" aria-hidden />
              Change password
            </h2>
            <FieldGroup className="mt-4 gap-3">
              <Field>
                <FieldLabel htmlFor="current-password">Current password</FieldLabel>
                <Input
                  id="current-password"
                  name="currentPassword"
                  type="password"
                  autoComplete="current-password"
                  className="h-10 rounded-xl"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="new-password">New password</FieldLabel>
                <Input
                  id="new-password"
                  name="newPassword"
                  type="password"
                  autoComplete="new-password"
                  className="h-10 rounded-xl"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="confirm-password">Confirm new password</FieldLabel>
                <Input
                  id="confirm-password"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  className="h-10 rounded-xl"
                />
              </Field>
            </FieldGroup>
            <Button type="submit" variant="outline" className="mt-4 w-full rounded-xl">
              Update password
            </Button>
          </form>

          <Alert className="rounded-2xl border-border bg-card">
            <ShieldCheckIcon />
            <AlertTitle>How sign-in works</AlertTitle>
            <AlertDescription>
              The real API keeps your session in an httpOnly, SameSite=Lax cookie, so page scripts
              can never read the token.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </>
  )
}
