'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { CameraIcon, KeyRoundIcon, ShieldCheckIcon } from 'lucide-react'
import { toast } from 'sonner'

import { PageHeader } from '@/components/dashboard/page-header'
import { StatusBadge } from '@/components/shared/status-badge'
import { UserAvatar } from '@/components/shared/user-avatar'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { formatDate, roleLabel } from '@/lib/format'
import type { User } from '@/lib/types'
import { updateMyPassword, updateMyProfile } from '@/service/userService'
import { useAuthStore } from '@/store/useAuthStore'

const genderItems = [
  { value: 'MALE', label: 'Male' },
  { value: 'FEMALE', label: 'Female' },
  { value: 'OTHER', label: 'Other' },
]

export function ProfileView({ initialUser }: { initialUser: User }) {
  const router = useRouter()
  const setUser = useAuthStore((s) => s.setUser)
  const [user, setLocalUser] = React.useState<User>(initialUser)

  const [fullName, setFullName] = React.useState(user.fullName)
  const [phoneNumber, setPhoneNumber] = React.useState(user.phoneNumber ?? '')
  const [university, setUniversity] = React.useState(user.university ?? '')
  const [address, setAddress] = React.useState(user.address ?? '')
  const [profession, setProfession] = React.useState(user.profession ?? '')
  const [bio, setBio] = React.useState(user.bio ?? '')
  const [gender, setGender] = React.useState<string>(user.gender ?? '')
  const [photoFile, setPhotoFile] = React.useState<File | null>(null)
  const [photoPreview, setPhotoPreview] = React.useState<string | null>(null)
  const [saving, setSaving] = React.useState(false)
  const [pwSaving, setPwSaving] = React.useState(false)
  const fileInputRef = React.useRef<HTMLInputElement | null>(null)

  React.useEffect(() => {
    return () => {
      if (photoPreview) URL.revokeObjectURL(photoPreview)
    }
  }, [photoPreview])

  const dirty =
    photoFile !== null ||
    fullName !== user.fullName ||
    phoneNumber !== (user.phoneNumber ?? '') ||
    university !== (user.university ?? '') ||
    address !== (user.address ?? '') ||
    profession !== (user.profession ?? '') ||
    bio !== (user.bio ?? '') ||
    gender !== (user.gender ?? '')

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please pick a valid image file (PNG, JPG, WebP).')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Profile photo must be smaller than 5 MB.')
      return
    }
    if (photoPreview) URL.revokeObjectURL(photoPreview)
    setPhotoFile(file)
    setPhotoPreview(URL.createObjectURL(file))
  }

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault()
    if (fullName.trim().length < 2) {
      toast.error('Full name must be at least 2 characters.')
      return
    }

    setSaving(true)
    const formData = new FormData()
    formData.append('fullName', fullName.trim())
    if (phoneNumber.trim()) formData.append('phoneNumber', phoneNumber.trim())
    if (university.trim()) formData.append('university', university.trim())
    if (address.trim()) formData.append('address', address.trim())
    if (profession.trim()) formData.append('profession', profession.trim())
    if (bio.trim()) formData.append('bio', bio.trim())
    if (gender) formData.append('gender', gender)
    if (photoFile) formData.append('profilePhoto', photoFile)

    const res = await updateMyProfile(formData)
    setSaving(false)

    if (res.success && res.data) {
      setLocalUser(res.data)
      setUser(res.data)
      setPhotoFile(null)
      if (photoPreview) {
        URL.revokeObjectURL(photoPreview)
        setPhotoPreview(null)
      }
      toast.success('Profile updated successfully!')
      router.refresh()
    } else {
      toast.error(res.message || 'Could not update profile.')
    }
  }

  const resetForm = () => {
    setFullName(user.fullName)
    setPhoneNumber(user.phoneNumber ?? '')
    setUniversity(user.university ?? '')
    setAddress(user.address ?? '')
    setProfession(user.profession ?? '')
    setBio(user.bio ?? '')
    setGender(user.gender ?? '')
    setPhotoFile(null)
    if (photoPreview) {
      URL.revokeObjectURL(photoPreview)
      setPhotoPreview(null)
    }
  }

  const changePassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const oldPassword = String(data.get('currentPassword') ?? '')
    const newPassword = String(data.get('newPassword') ?? '')
    const confirmPassword = String(data.get('confirmPassword') ?? '')

    if (!oldPassword) {
      toast.error('Enter your current password.')
      return
    }
    if (newPassword.length < 8) {
      toast.error('New password must be at least 8 characters.')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('The new passwords do not match.')
      return
    }

    setPwSaving(true)
    const res = await updateMyPassword({ oldPassword, newPassword })
    setPwSaving(false)
    if (res.success) {
      form.reset()
      toast.success('Password updated successfully!')
    } else {
      toast.error(res.message || 'Could not change password.')
    }
  }

  return (
    <>
      <PageHeader
        eyebrow={`${roleLabel[user.role]} dashboard`}
        title="Your profile"
        description="Update your details, upload a profile photo to Cloudinary, and keep your password secure."
      />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
        <form onSubmit={saveProfile} className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
          <h2 className="font-display text-lg font-semibold">Personal details</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Your photo and name are visible across bookings, listings, and reviews.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-4 rounded-xl bg-muted/40 p-4">
            <UserAvatar
              name={fullName || user.fullName}
              role={user.role}
              src={photoPreview ?? user.profilePhoto}
              className="size-16"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">Profile photo</p>
              <p className="text-xs text-muted-foreground">
                JPG, PNG or WebP up to 5 MB. Stored securely on Cloudinary.
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="rounded-lg"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <CameraIcon data-icon="inline-start" />
                  {photoFile ? 'Change selected photo' : 'Upload photo'}
                </Button>
                {photoFile && (
                  <span className="self-center text-xs text-muted-foreground truncate max-w-44">
                    {photoFile.name}
                  </span>
                )}
              </div>
            </div>
          </div>

          <FieldGroup className="mt-5">
            <Field>
              <FieldLabel htmlFor="profile-name">Full name</FieldLabel>
              <Input
                id="profile-name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                autoComplete="name"
                className="h-10 rounded-xl"
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="profile-email">Email address</FieldLabel>
              <Input
                id="profile-email"
                value={user.email}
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
                  value={phoneNumber}
                  onChange={(event) => setPhoneNumber(event.target.value)}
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
                <FieldDescription>Required for students before applying to a hostel.</FieldDescription>
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="profile-university">University / institution</FieldLabel>
              <Input
                id="profile-university"
                value={university}
                onChange={(event) => setUniversity(event.target.value)}
                placeholder="e.g. Jashore University of Science & Technology"
                className="h-10 rounded-xl"
              />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="profile-profession">Profession</FieldLabel>
                <Input
                  id="profile-profession"
                  value={profession}
                  onChange={(event) => setProfession(event.target.value)}
                  placeholder="Student / Hostel Manager"
                  className="h-10 rounded-xl"
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="profile-address">Address</FieldLabel>
                <Input
                  id="profile-address"
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="City, area"
                  className="h-10 rounded-xl"
                />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="profile-bio">Bio</FieldLabel>
              <Textarea
                id="profile-bio"
                rows={3}
                maxLength={500}
                value={bio}
                onChange={(event) => setBio(event.target.value)}
                placeholder="Short introduction…"
                className="rounded-xl"
              />
            </Field>
          </FieldGroup>

          <div className="mt-5 flex items-center justify-end gap-2">
            <Button type="button" variant="ghost" disabled={!dirty || saving} onClick={resetForm}>
              Reset
            </Button>
            <Button type="submit" disabled={!dirty || saving} className="rounded-xl">
              {saving ? <Spinner /> : null}
              {saving ? 'Saving…' : 'Save changes'}
            </Button>
          </div>
        </form>

        <div className="flex flex-col gap-5">
          <section className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
            <div className="flex items-center gap-3">
              <UserAvatar
                name={user.fullName}
                role={user.role}
                src={photoPreview ?? user.profilePhoto}
                className="size-12"
              />
              <div className="min-w-0">
                <p className="truncate font-display text-lg font-semibold">{user.fullName}</p>
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <dl className="mt-4 flex flex-col gap-2.5 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Role</dt>
                <dd>
                  <StatusBadge status={user.role} kind="role" />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Account status</dt>
                <dd>
                  <StatusBadge status={user.status === 'BLOCKED' ? 'BLOCKED' : 'ACTIVE'} kind="user" />
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Member since</dt>
                <dd className="font-medium">{formatDate(user.createdAt)}</dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="text-muted-foreground">Account ID</dt>
                <dd className="truncate font-mono text-[0.7rem] text-muted-foreground max-w-44">
                  {user.id}
                </dd>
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
            <Button type="submit" variant="outline" disabled={pwSaving} className="mt-4 w-full rounded-xl">
              {pwSaving ? <Spinner /> : null}
              {pwSaving ? 'Updating…' : 'Update password'}
            </Button>
          </form>

          <Alert className="rounded-2xl border-border bg-card">
            <ShieldCheckIcon />
            <AlertTitle>Protected session</AlertTitle>
            <AlertDescription>
              Your access and refresh tokens are kept in httpOnly cookies and rotated automatically
              by Next.js proxy middleware.
            </AlertDescription>
          </Alert>
        </div>
      </div>
    </>
  )
}
