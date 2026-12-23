'use client'

import * as React from 'react'
import Image from 'next/image'

import { useAppStore, type NewHostelInput } from '@/components/providers/app-store'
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
import { Field, FieldDescription, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { amenityOptions, cityOptions } from '@/lib/format'
import type { Gender, Hostel } from '@/lib/types'

const imageOptions = [
  { value: '/images/hostels/green-acre.jpg', label: 'Brick & trees' },
  { value: '/images/hostels/chachra-nest.jpg', label: 'Mint facade' },
  { value: '/images/hostels/shapla.jpg', label: 'Pink & white' },
  { value: '/images/hostels/campus-view.jpg', label: 'Modern concrete' },
  { value: '/images/hostels/khulna-scholars.jpg', label: 'Teal veranda' },
  { value: '/images/hostels/aparajita.jpg', label: 'Cream & green' },
  { value: '/images/hostels/uttara-lodge.jpg', label: 'Grey & yellow' },
  { value: '/images/hostels/dhanmondi.jpg', label: 'White & sage' },
  { value: '/images/hostels/mirpur.jpg', label: 'Blue-grey urban' },
  { value: '/images/hostels/bashundhara.jpg', label: 'White & timber' },
]

const cityItems = cityOptions.map((city) => ({ value: city, label: city }))

const emptyForm: NewHostelInput = {
  name: '',
  description: '',
  address: '',
  area: '',
  city: 'Jashore',
  genderType: 'MALE',
  amenities: [],
  imageUrl: imageOptions[0].value,
  isPublished: false,
}

export function HostelFormDialog({
  open,
  onOpenChange,
  hostel,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  hostel?: Hostel | null
}) {
  const { actions } = useAppStore()
  const [form, setForm] = React.useState<NewHostelInput>(emptyForm)
  const [errors, setErrors] = React.useState<Record<string, string>>({})

  React.useEffect(() => {
    if (!open) return
    if (hostel) {
      setForm({
        name: hostel.name,
        description: hostel.description,
        address: hostel.address,
        area: hostel.area,
        city: hostel.city,
        genderType: hostel.genderType,
        amenities: hostel.amenities,
        imageUrl: hostel.imageUrl ?? imageOptions[0].value,
        isPublished: hostel.isPublished,
      })
    } else {
      setForm(emptyForm)
    }
    setErrors({})
  }, [open, hostel])

  const update = <K extends keyof NewHostelInput>(key: K, value: NewHostelInput[K]) => {
    setForm((current) => ({ ...current, [key]: value }))
  }

  const toggleAmenity = (amenity: string, checked: boolean) => {
    setForm((current) => ({
      ...current,
      amenities: checked
        ? [...current.amenities, amenity]
        : current.amenities.filter((item) => item !== amenity),
    }))
  }

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const nextErrors: Record<string, string> = {}
    if (form.name.trim().length < 3) nextErrors.name = 'Give the hostel a name (3+ characters).'
    if (form.description.trim().length < 20)
      nextErrors.description = 'Describe the hostel in at least 20 characters.'
    if (form.address.trim().length < 5) nextErrors.address = 'Add the street address.'
    if (form.area.trim().length < 2) nextErrors.area = 'Add the area or neighbourhood.'
    if (form.amenities.length === 0) nextErrors.amenities = 'Pick at least one amenity.'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) return

    const result = hostel
      ? actions.updateHostel(hostel.id, form)
      : actions.createHostel(form)
    if (result.ok) onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{hostel ? 'Edit hostel' : 'Add a new hostel'}</DialogTitle>
          <DialogDescription>
            {hostel
              ? 'Changes are visible to students as soon as the hostel is published.'
              : 'Create the hostel first, then add rooms and seats. You can publish it whenever it is ready.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="flex flex-col gap-5" noValidate>
          <FieldGroup>
            <Field data-invalid={!!errors.name || undefined}>
              <FieldLabel htmlFor="hostel-name">Hostel name</FieldLabel>
              <Input
                id="hostel-name"
                value={form.name}
                onChange={(event) => update('name', event.target.value)}
                placeholder="e.g. Chachra Nest"
                aria-invalid={!!errors.name || undefined}
                className="h-10 rounded-xl"
              />
              {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
            </Field>

            <Field data-invalid={!!errors.description || undefined}>
              <FieldLabel htmlFor="hostel-description">Description</FieldLabel>
              <Textarea
                id="hostel-description"
                rows={4}
                maxLength={700}
                value={form.description}
                onChange={(event) => update('description', event.target.value)}
                placeholder="What makes this hostel a good place to live? Distance from campus, study spaces, food, security…"
                aria-invalid={!!errors.description || undefined}
                className="rounded-xl"
              />
              {errors.description && <p className="text-sm text-destructive">{errors.description}</p>}
            </Field>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field data-invalid={!!errors.address || undefined}>
                <FieldLabel htmlFor="hostel-address">Street address</FieldLabel>
                <Input
                  id="hostel-address"
                  value={form.address}
                  onChange={(event) => update('address', event.target.value)}
                  placeholder="House 12, Road 3"
                  aria-invalid={!!errors.address || undefined}
                  className="h-10 rounded-xl"
                />
                {errors.address && <p className="text-sm text-destructive">{errors.address}</p>}
              </Field>
              <Field data-invalid={!!errors.area || undefined}>
                <FieldLabel htmlFor="hostel-area">Area / neighbourhood</FieldLabel>
                <Input
                  id="hostel-area"
                  value={form.area}
                  onChange={(event) => update('area', event.target.value)}
                  placeholder="Chachra"
                  aria-invalid={!!errors.area || undefined}
                  className="h-10 rounded-xl"
                />
                {errors.area && <p className="text-sm text-destructive">{errors.area}</p>}
              </Field>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="hostel-city">City</FieldLabel>
                <Select
                  items={cityItems}
                  value={form.city}
                  onValueChange={(value) => update('city', value ?? 'Jashore')}
                >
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
                  value={[form.genderType]}
                  onValueChange={(values) =>
                    update('genderType', (values[0] as Gender) ?? form.genderType)
                  }
                  className="h-10 w-full rounded-xl bg-muted p-1"
                >
                  <ToggleGroupItem
                    value="MALE"
                    className="h-full flex-1 rounded-lg text-sm text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm"
                  >
                    Boys
                  </ToggleGroupItem>
                  <ToggleGroupItem
                    value="FEMALE"
                    className="h-full flex-1 rounded-lg text-sm text-muted-foreground aria-pressed:bg-card aria-pressed:text-foreground aria-pressed:shadow-sm"
                  >
                    Girls
                  </ToggleGroupItem>
                </ToggleGroup>
                <FieldDescription>Hostels are single-gender; the API rejects mismatches.</FieldDescription>
              </Field>
            </div>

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
                      checked={form.amenities.includes(amenity)}
                      onCheckedChange={(checked) => toggleAmenity(amenity, checked === true)}
                    />
                    {amenity}
                  </label>
                ))}
              </div>
              {errors.amenities && <p className="text-sm text-destructive">{errors.amenities}</p>}
            </FieldSet>

            <Field>
              <FieldLabel>Cover photo</FieldLabel>
              <div className="grid grid-cols-5 gap-2">
                {imageOptions.map((option) => {
                  const selected = form.imageUrl === option.value
                  return (
                    <button
                      key={option.value}
                      type="button"
                      title={option.label}
                      aria-label={`Use cover photo: ${option.label}`}
                      aria-pressed={selected}
                      onClick={() => update('imageUrl', option.value)}
                      className={
                        selected
                          ? 'relative aspect-[4/3] overflow-hidden rounded-lg ring-3 ring-primary ring-offset-2 ring-offset-popover'
                          : 'relative aspect-[4/3] overflow-hidden rounded-lg opacity-75 ring-1 ring-foreground/10 transition hover:opacity-100'
                      }
                    >
                      <Image src={option.value} alt="" fill sizes="96px" className="object-cover" />
                    </button>
                  )
                })}
              </div>
              <FieldDescription>Pick from the shared sample gallery for this demo.</FieldDescription>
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
                checked={Boolean(form.isPublished)}
                onCheckedChange={(checked) => update('isPublished', checked)}
              />
            </div>
          </FieldGroup>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">{hostel ? 'Save changes' : 'Create hostel'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
