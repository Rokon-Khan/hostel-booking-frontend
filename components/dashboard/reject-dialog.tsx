'use client'

import * as React from 'react'

import { useAppStore } from '@/components/providers/app-store'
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
import { Textarea } from '@/components/ui/textarea'
import { bookingDetails } from '@/lib/selectors'

const suggestions = [
  'Seat already reserved for a returning student.',
  'Student ID could not be verified.',
  'Requested move-in date is not available.',
]

export function RejectDialog({
  bookingId,
  open,
  onOpenChange,
}: {
  bookingId: string | null
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { state, actions } = useAppStore()
  const [reason, setReason] = React.useState('')
  const details = bookingId ? bookingDetails(state, bookingId) : null

  React.useEffect(() => {
    if (open) setReason('')
  }, [open])

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!bookingId) return
    const result = actions.rejectBooking(bookingId, reason)
    if (result.ok) onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Reject application</DialogTitle>
          <DialogDescription>
            {details?.student
              ? `${details.student.name}'s request for Room ${details.room?.roomNumber} · Seat ${details.seat?.label}.`
              : 'Give the student a clear reason — it is shown on their booking.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="reject-reason">Reason for rejection</FieldLabel>
              <Textarea
                id="reject-reason"
                rows={3}
                maxLength={240}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
                placeholder="Explain briefly so the student knows what to fix…"
                className="rounded-xl"
              />
              <FieldDescription>At least 5 characters. The student can re-apply afterwards.</FieldDescription>
            </Field>
          </FieldGroup>

          <div className="flex flex-wrap gap-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setReason(suggestion)}
                className="rounded-full bg-muted px-2.5 py-1 text-left text-xs text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
              >
                {suggestion}
              </button>
            ))}
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Keep pending
            </Button>
            <Button type="submit" variant="destructive" disabled={reason.trim().length < 5}>
              Reject application
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
