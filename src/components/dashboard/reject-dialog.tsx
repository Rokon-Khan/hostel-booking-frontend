'use client'

import * as React from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Field, FieldDescription, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Spinner } from '@/components/ui/spinner'
import { Textarea } from '@/components/ui/textarea'
import { rejectBooking } from '@/service/bookingService'

export function RejectDialog({
  bookingId,
  open,
  onOpenChange,
  onSuccess,
}: {
  bookingId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess?: () => void
}) {
  const [reason, setReason] = React.useState('')
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    if (open) setReason('')
  }, [open])

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!bookingId) return
    if (reason.trim().length < 5) {
      toast.error('Please enter at least 5 characters explaining the reason.')
      return
    }
    setSaving(true)
    const res = await rejectBooking(bookingId, reason.trim())
    setSaving(false)
    if (res.success) {
      toast.success('Application rejected.')
      onOpenChange(false)
      onSuccess?.()
    } else {
      toast.error(res.message || 'Could not reject application.')
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => !saving && onOpenChange(next)}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reject this application?</DialogTitle>
          <DialogDescription>
            The student will see this message and receive an email notification.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="reject-reason">Reason</FieldLabel>
              <Textarea
                id="reject-reason"
                rows={3}
                maxLength={300}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Room is reserved for a returning student."
                className="rounded-xl"
              />
              <FieldDescription>At least 5 characters.</FieldDescription>
            </Field>
          </FieldGroup>
          <DialogFooter>
            <Button type="button" variant="outline" disabled={saving} onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="destructive" disabled={saving}>
              {saving ? <Spinner /> : null}
              {saving ? 'Rejecting…' : 'Reject application'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
