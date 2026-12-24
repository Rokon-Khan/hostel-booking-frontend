'use client'

import * as React from 'react'
import { useRouter } from 'next/navigation'
import { MessageSquareTextIcon, PencilIcon, StarIcon, Trash2Icon } from 'lucide-react'
import { toast } from 'sonner'

import { RatingStars } from '@/components/shared/rating-stars'
import { UserAvatar } from '@/components/shared/user-avatar'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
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
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { Textarea } from '@/components/ui/textarea'
import { timeAgo } from '@/lib/format'
import type { ReviewListPayload } from '@/lib/types'
import { cn } from '@/lib/utils'
import {
  createHostelReview,
  deleteReview,
  updateReview,
} from '@/service/reviewService'
import { useAuthStore } from '@/store/useAuthStore'

function RatingInput({
  value,
  onChange,
  idPrefix,
}: {
  value: number
  onChange: (value: number) => void
  idPrefix: string
}) {
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label="Star rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          id={`${idPrefix}-${star}`}
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} star${star === 1 ? '' : 's'}`}
          onClick={() => onChange(star)}
          className="rounded-md p-0.5 transition-transform hover:scale-110"
        >
          <StarIcon
            className={cn(
              'size-6 transition-colors',
              star <= value ? 'fill-saffron text-saffron' : 'fill-transparent text-border',
            )}
          />
        </button>
      ))}
      <span className="ml-2 text-sm text-muted-foreground">{value}/5</span>
    </div>
  )
}

export function ReviewsSection({
  hostelId,
  initialData,
  canReview,
}: {
  hostelId: string
  initialData: ReviewListPayload
  canReview: boolean
}) {
  const router = useRouter()
  const currentUser = useAuthStore((s) => s.user)

  const { reviews, summary } = initialData
  const myReview = currentUser
    ? reviews.find((review) => review.studentId === currentUser.id)
    : undefined

  const [rating, setRating] = React.useState(5)
  const [comment, setComment] = React.useState('')
  const [submitting, setSubmitting] = React.useState(false)
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [editRating, setEditRating] = React.useState(5)
  const [editComment, setEditComment] = React.useState('')
  const [deleteId, setDeleteId] = React.useState<string | null>(null)

  const submitNew = async (event: React.FormEvent) => {
    event.preventDefault()
    if (comment.trim().length < 12) {
      toast.error('Please write at least 12 characters.')
      return
    }
    setSubmitting(true)
    const res = await createHostelReview(hostelId, { rating, comment: comment.trim() })
    setSubmitting(false)
    if (res.success) {
      toast.success('Review posted!')
      setComment('')
      setRating(5)
      router.refresh()
    } else {
      toast.error(res.message || 'Could not post review.')
    }
  }

  const startEdit = (reviewId: string) => {
    const r = reviews.find((item) => item.id === reviewId)
    if (!r) return
    setEditingId(reviewId)
    setEditRating(r.rating)
    setEditComment(r.comment)
  }

  const saveEdit = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!editingId) return
    const res = await updateReview(editingId, hostelId, {
      rating: editRating,
      comment: editComment.trim(),
    })
    if (res.success) {
      toast.success('Review updated!')
      setEditingId(null)
      router.refresh()
    } else {
      toast.error(res.message || 'Could not update review.')
    }
  }

  const confirmDelete = async () => {
    if (!deleteId) return
    const res = await deleteReview(deleteId, hostelId)
    setDeleteId(null)
    if (res.success) {
      toast.success('Review deleted.')
      router.refresh()
    } else {
      toast.error(res.message || 'Could not delete review.')
    }
  }

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-20">
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <h2 id="reviews-title" className="font-display text-2xl font-semibold tracking-tight">
            Reviews from residents
          </h2>
          <span className="text-sm text-muted-foreground">
            {summary.count} review{summary.count === 1 ? '' : 's'}
          </span>
        </div>

        <div className="grid gap-6 rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:grid-cols-[10rem_1fr] sm:p-6">
          <div className="flex flex-col items-start gap-1">
            <p className="font-display text-4xl font-semibold tracking-tight">
              {summary.count ? summary.average.toFixed(1) : '—'}
            </p>
            <RatingStars value={summary.average} size="md" />
            <p className="text-xs text-muted-foreground">
              {summary.count
                ? `Based on ${summary.count} verified stay${summary.count === 1 ? '' : 's'}`
                : 'No reviews yet'}
            </p>
          </div>
          <ul className="flex flex-col justify-center gap-1.5">
            {summary.distribution.map((row) => (
              <li key={row.star} className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="flex w-10 items-center gap-0.5">
                  {row.star}
                  <StarIcon className="size-3 fill-saffron text-saffron" aria-hidden />
                </span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <span
                    className="block h-full rounded-full bg-primary"
                    style={{ width: `${summary.count ? (row.count / summary.count) * 100 : 0}%` }}
                  />
                </span>
                <span className="w-5 text-right tabular-nums">{row.count}</span>
              </li>
            ))}
          </ul>
        </div>

        {currentUser && canReview && !myReview && (
          <form onSubmit={submitNew} className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6">
            <h3 className="font-display text-lg font-semibold">Share your experience</h3>
            <FieldGroup className="mt-4">
              <Field>
                <FieldLabel htmlFor="new-review-rating">Your rating</FieldLabel>
                <RatingInput value={rating} onChange={setRating} idPrefix="new-review-rating" />
              </Field>
              <Field>
                <FieldLabel htmlFor="new-review-comment">Your review</FieldLabel>
                <Textarea
                  id="new-review-comment"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={4}
                  placeholder="Rooms, food, security, manager, distance to campus…"
                  className="rounded-xl"
                  maxLength={600}
                />
              </Field>
            </FieldGroup>
            <div className="mt-4 flex justify-end">
              <Button type="submit" disabled={submitting || comment.trim().length < 12}>
                {submitting ? 'Posting…' : 'Post review'}
              </Button>
            </div>
          </form>
        )}

        {currentUser && !canReview && !myReview && (
          <Alert className="rounded-xl border-border bg-card">
            <MessageSquareTextIcon />
            <AlertTitle>Reviews come from verified residents</AlertTitle>
            <AlertDescription>
              Only students with a paid or completed stay at this hostel can review it.
            </AlertDescription>
          </Alert>
        )}

        {!currentUser && (
          <Alert className="rounded-xl border-border bg-card">
            <MessageSquareTextIcon />
            <AlertTitle>Stayed here before?</AlertTitle>
            <AlertDescription>
              Sign in with the account you booked with to write a review.
            </AlertDescription>
          </Alert>
        )}

        {reviews.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
            This hostel is new — no reviews yet.
          </p>
        ) : (
          <ul className="flex flex-col gap-4">
            {reviews.map((review) => {
              const isMine = currentUser?.id === review.studentId
              const canDelete = isMine || currentUser?.role === 'ADMIN'
              const isEditing = editingId === review.id

              return (
                <li key={review.id} className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
                  {isEditing ? (
                    <form onSubmit={saveEdit} className="flex flex-col gap-4">
                      <RatingInput value={editRating} onChange={setEditRating} idPrefix="edit-review-rating" />
                      <Textarea
                        value={editComment}
                        onChange={(e) => setEditComment(e.target.value)}
                        rows={3}
                        maxLength={600}
                        className="rounded-xl"
                      />
                      <div className="flex justify-end gap-2">
                        <Button type="button" variant="ghost" onClick={() => setEditingId(null)}>
                          Cancel
                        </Button>
                        <Button type="submit">Save changes</Button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <UserAvatar
                            name={review.student?.fullName ?? 'Student'}
                            src={review.student?.profilePhoto}
                          />
                          <div>
                            <p className="text-sm font-medium">{review.student?.fullName ?? 'Student'}</p>
                            <p className="text-xs text-muted-foreground">
                              {review.student?.university ?? 'Verified resident'} · {timeAgo(review.createdAt)}
                            </p>
                          </div>
                        </div>
                        <RatingStars value={review.rating} />
                      </div>
                      <p className="mt-3 text-sm/relaxed text-foreground">{review.comment}</p>
                      {(isMine || canDelete) && (
                        <div className="mt-3 flex justify-end gap-1">
                          {isMine && (
                            <Button variant="ghost" size="sm" onClick={() => startEdit(review.id)}>
                              <PencilIcon data-icon="inline-start" />
                              Edit
                            </Button>
                          )}
                          {canDelete && (
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => setDeleteId(review.id)}
                            >
                              <Trash2Icon data-icon="inline-start" />
                              Delete
                            </Button>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>

      <AlertDialog open={deleteId !== null} onOpenChange={(open) => !open && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this review?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the rating and comment from this hostel.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep review</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete review</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
