'use client'

import * as React from 'react'
import { ImagePlusIcon } from 'lucide-react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinner'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { amenityOptions, cityOptions } from '@/lib/format'
import type { Gender, Hostel, User } from '@/lib/types'
import { createHostel, updateHostel } from '@/service/hostelService'

const cityItems = cityOptions.map((city) => ({ value: city, label: city }))

export function HostelFormDialog({
  open,
  onOpenChange,
  hostel,
  managers,
  onSuccess,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  hostel?: Hostel | null
  managers?: User[]
  onSuccess?: () => void
}) {
  const [name, setName] = React.useState('')
  const [description, setDescription] = React.useState('')
  const [address, setAddress] = React.useState('')
  const [area, setArea] = React.useState('')
  const [city, setCity] = React.useState('Jashore')
  const [genderType, setGenderType] = React.useState<Gender>('MALE')
  const [amenities, setAmenities] = React.useState<string[]>([])
  const [isPublished, setIsPublished] = React.useState(false)
  const [managerId, setManagerId] = React.useState<string>('')
  const [imageFile, setImageFile] = React.useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = React.useState<string | null>(null)
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [saving, setSaving] = React.useState(false)
  const fileRef = React.useRef<HTMLInputElement | null>(null)

  React.useEffect(() => {
    if (!open) return
    setErrors({})
    setImageFile(null)
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setPreviewUrl(null)

    if (hostel) {
      setName(hostel.name)
      setDescription(hostel.description)
      setAddress(hostel.address)
      setArea(hostel.area)
      setCity(hostel.city)
      setGenderType(hostel.genderType)
      setAmenities(hostel.amenities)
      setIsPublished(hostel.isPublished)
      setManagerId(hostel.managerId ?? '')
    } else {
      setName('')
      setDescription('')
      setAddress('')
      setArea('')
      setCity('Jashore')
      setGenderType('MALE')
      setAmenities([])
      setIsPublished(false)
      setManagerId(managers?.[0]?.id ?? '')
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, hostel])

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('Please pick an image file.')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Cover image must be smaller than 5 MB.')
      return
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl)
    setImageFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const toggleAmenity = (amenity: string, checked: boolean) => {
    setAmenities((prev) =>
      checked ? [...prev, amenity] : prev.filter((item) => item !== amenity),
    )
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (name.trim().length < 3) nextErrors.name = 'Give the hostel a name (3+ characters).'
    if (description.trim().length < 20)
      nextErrors.description = 'Describe the hostel in at least 20 characters.'
    if (address.trim().length < 5) nextErrors.address = 'Add the street address.'
    if (area.trim().length < 2) nextErrors.area = 'Add the area or neighbourhood.'
    if (amenities.length === 0) nextErrors.amenities = 'Pick at least one amenity.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    const formData = new FormData()
    formData.append('name', name.trim())
    formData.append('description', description.trim())
    formData.append('address', address.trim())
    formData.append('area', area.trim())
    formData.append('city', city)
    formData.append('genderType', genderType)
    formData.append('amenities', JSON.stringify(amenities))
    formData.append('isPublished', String(isPublished))
    if (managers && managerId) formData.append('managerId', managerId)
    if (imageFile) formData.append('image', imageFile)

    setSaving(true)
    const res = hostel
      ? await updateHostel(hostel.id, formData)
      : await createHostel(formData)
    setSaving(false)

    if (res.success) {
      toast.success(hostel ? 'Hostel updated!' : 'Hostel created!')
      onOpenChange(false)
      onSuccess?.()
    } else {
      toast.error(res.message || 'Could not save hostel.')
    }
  }

  const displayImage =
    previewUrl ||
    (hostel?.imageUrl && !hostel.imageUrl.includes('example.jpg')
      ? hostel.imageUrl
      : null)

  return (
    <Dialog open={open} onOpenChange={(next) => !saving && onOpenChange(next)}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{hostel ? 'Edit hostel' : 'Add a new hostel'}</DialogTitle>
          <DialogDescription>
            {hostel
              ? 'Updates go live immediately for published listings.'
              : 'Create the hostel, upload a cover photo, then add rooms and seats.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
          <FieldGroup>
            <Field data-invalid={!!errors.name || undefined}>
              <FieldLabel htmlFor="hostel-name">Hostel name</FieldLabel>
              <Input
                id="hostel-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Chachra Nest"
                className="h-10 rounded-xl"
              />
              {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
            </Field>

            <Field data-invalid={!!errors.description || undefined}>
              <FieldLabel htmlFor="hostel-description">Description</FieldLabel>
              <Textarea
                id="hostel-description"
                rows={4}
                maxLength={1500}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Distance from campus, study spaces, food, security…"
                className="rounded-xl"
              />
              {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!errors.address || undefined}>
                <FieldLabel htmlFor="hostel-address">Street address</FieldLabel>
                <Input
                  id="hostel-address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House 12, Road 3"
                  className="h-10 rounded-xl"
                />
                {errors.address && <p className="text-sm text-destructive">{errors.address}</p>}
              </Field>
              <Field data-invalid={!!errors.area || undefined}>
                <FieldLabel htmlFor="hostel-area">Area / neighbourhood</FieldLabel>
                <Input
                  id="hostel-area"
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="Chachra"
                  className="h-10 rounded-xl"
                />
                {errors.area && <p className="text-sm text-destructive">{errors.area}</p>}
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="hostel-city">City</FieldLabel>
                <Select items={cityItems} value={city} onValueChange={(v) => setCity(v ?? 'Jashore')}>
                  <SelectTrigger id="hostel-city" className="h-10 w-full rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {cityItems.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel>Hostel type</FieldLabel>
                <ToggleGroup
                  value={[genderType]}
                  onValueChange={(values) => setGenderType((values[0] as Gender) ?? genderType)}
                  className="h-10 w-full rounded-xl bg-muted p-1"
                >
                  <ToggleGroupItem value="MALE" className="h-full flex-1 rounded-lg text-sm">
                    Boys
                  </ToggleGroupItem>
                  <ToggleGroupItem value="FEMALE" className="h-full flex-1 rounded-lg text-sm">
                    Girls
                  </ToggleGroupItem>
                </ToggleGroup>
              </Field>
            </div>

            {managers && managers.length > 0 && (
              <Field>
                <FieldLabel htmlFor="hostel-manager">Assigned manager</FieldLabel>
                <Select
                  items={managers.map((m) => ({
                    value: m.id,
                    label: `${m.fullName} (${m.email})`,
                  }))}
                  value={managerId || null}
                  onValueChange={(v) => setManagerId(v ?? '')}
                >
                  <SelectTrigger id="hostel-manager" className="h-10 w-full rounded-xl">
                    <SelectValue placeholder="Select a manager" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {managers.map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.fullName} ({m.email})
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
                <FieldDescription>
                  This manager receives and approves seat applications for this hostel.
                </FieldDescription>
              </Field>
            )}

            <FieldSet data-invalid={!!errors.amenities || undefined}>
              <FieldLegend variant="label">Amenities</FieldLegend>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3">
                {amenityOptions.map((amenity) => (
                  <label
                    key={amenity}
                    htmlFor={`amenity-${amenity}`}
                    className="flex cursor-pointer items-center gap-2 text-sm"
                  >
                    <Checkbox
                      id={`amenity-${amenity}`}
                      checked={amenities.includes(amenity)}
                      onCheckedChange={(checked) => toggleAmenity(amenity, checked === true)}
                    />
                    {amenity}
                  </label>
                ))}
              </div>
              {errors.amenities && <p className="text-sm text-destructive">{errors.amenities}</p>}
            </FieldSet>

            <Field>
              <FieldLabel>Cover photo (Cloudinary)</FieldLabel>
              <div className="flex flex-col gap-3">
                {displayImage && (
                  <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-muted ring-1 ring-border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={displayImage} alt="Hostel preview" className="size-full object-cover" />
                  </div>
                )}
                <div className="flex items-center gap-3">
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFile}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="rounded-xl"
                    onClick={() => fileRef.current?.click()}
                  >
                    <ImagePlusIcon data-icon="inline-start" />
                    {displayImage ? 'Replace cover photo' : 'Upload cover photo'}
                  </Button>
                  {imageFile && (
                    <span className="truncate text-xs text-muted-foreground">{imageFile.name}</span>
                  )}
                </div>
              </div>
              <FieldDescription>JPG, PNG or WebP up to 5 MB.</FieldDescription>
            </Field>

            <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background px-3.5 py-3">
              <div>
                <FieldLabel htmlFor="hostel-published" className="text-sm">
                  Published
                </FieldLabel>
                <FieldDescription>
                  Published hostels appear in search and accept applications.
                </FieldDescription>
              </div>
              <Switch
                id="hostel-published"
                checked={isPublished}
                onCheckedChange={setIsPublished}
              />
            </div>
          </FieldGroup>

          <DialogFooter>
            <Button type="button" variant="outline" disabled={saving} onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? <Spinner /> : null}
              {saving ? 'Saving…' : hostel ? 'Save changes' : 'Create hostel'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
