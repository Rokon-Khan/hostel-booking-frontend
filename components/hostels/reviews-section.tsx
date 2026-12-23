'use client'

import * as React from 'react'
import { MessageSquareTextIcon, PencilIcon, StarIcon, Trash2Icon } from 'lucide-react'

import { useAppStore } from '@/components/providers/app-store'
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
import { canStudentReview, findUser } from '@/lib/selectors'
import { cn } from '@/lib/utils'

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
          className="rounded-md p-0.5 outline-none transition-transform hover:scale-110 focus-visible:ring-3 focus-visible:ring-ring/60"
        >
          <StarIcon
            className={cn(
              'size-6 transition-colors',
              star <= value ? 'fill-saffron text-saffron' : 'fill-transparent text-border',
            )}
            aria-hidden
          />
        </button>
      ))}
      <span className="ml-2 text-sm text-muted-foreground">
        {value > 0 ? `${value}/5` : 'Tap to rate'}
      </span>
    </div>
  )
}

export function ReviewsSection({ hostelId }: { hostelId: string }) {
  const { state, currentUser, actions } = useAppStore()

  const reviews = state.reviews
    .filter((review) => review.hostelId === hostelId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

  const total = reviews.length
  const average = total ? reviews.reduce((sum, review) => sum + review.rating, 0) / total : 0
  const distribution = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: reviews.filter((review) => review.rating === star).length,
  }))

  const myReview = currentUser
    ? reviews.find((review) => review.studentId === currentUser.id)
    : undefined
  const eligible = currentUser
    ? canStudentReview(state, currentUser.id, hostelId)
    : false

  const [rating, setRating] = React.useState(5)
  const [comment, setComment] = React.useState('')
  const [editingId, setEditingId] = React.useState<string | null>(null)
  const [editRating, setEditRating] = React.useState(5)
  const [editComment, setEditComment] = React.useState('')
  const [deleteId, setDeleteId] = React.useState<string | null>(null)

  const submitNew = (event: React.FormEvent) => {
    event.preventDefault()
    const result = actions.addReview(hostelId, rating, comment)
    if (result.ok) {
      setComment('')
      setRating(5)
    }
  }

  const startEdit = (reviewId: string) => {
    const review = reviews.find((item) => item.id === reviewId)
    if (!review) return
    setEditingId(reviewId)
    setEditRating(review.rating)
    setEditComment(review.comment)
  }

  const saveEdit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!editingId) return
    const result = actions.updateReview(editingId, editRating, editComment)
    if (result.ok) setEditingId(null)
  }

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-20">
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between gap-4">
          <h2 id="reviews-title" className="font-display text-2xl font-semibold tracking-tight">
            Reviews from residents
          </h2>
          <span className="text-sm text-muted-foreground">
            {total} review{total === 1 ? '' : 's'}
          </span>
        </div>

        <div className="grid gap-6 rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:grid-cols-[10rem_1fr] sm:p-6">
          <div className="flex flex-col items-start gap-1">
            <p className="font-display text-4xl font-semibold tracking-tight">
              {total ? average.toFixed(1) : '—'}
            </p>
            <RatingStars value={average} size="md" />
            <p className="text-xs text-muted-foreground">
              {total ? `Based on ${total} verified stay${total === 1 ? '' : 's'}` : 'No reviews yet'}
            </p>
          </div>
          <ul className="flex flex-col justify-center gap-1.5">
            {distribution.map((row) => (
              <li key={row.star} className="flex items-center gap-2 text-xs text-muted-foreground">
                <span className="flex w-10 items-center gap-0.5">
                  {row.star}
                  <StarIcon className="size-3 fill-saffron text-saffron" aria-hidden />
                </span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                  <span
                    className="block h-full rounded-full bg-primary"
                    style={{ width: `${total ? (row.count / total) * 100 : 0}%` }}
                  />
                </span>
                <span className="w-5 text-right tabular-nums">{row.count}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Write / edit form */}
        {currentUser && eligible && !myReview && (
          <form
            onSubmit={submitNew}
            className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10 sm:p-6"
          >
            <h3 className="font-display text-lg font-semibold">Share your experience</h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Your review is public and helps the next student choose with confidence.
            </p>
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
                  onChange={(event) => setComment(event.target.value)}
                  rows={4}
                  placeholder="What was living here actually like? Rooms, food, security, manager, distance to campus…"
                  className="rounded-xl"
                  maxLength={600}
                />
              </Field>
            </FieldGroup>
            <div className="mt-4 flex justify-end">
              <Button type="submit" disabled={comment.trim().length < 12}>
                Post review
              </Button>
            </div>
          </form>
        )}

        {currentUser && !eligible && !myReview && (
          <Alert className="rounded-xl border-border bg-card">
            <MessageSquareTextIcon />
            <AlertTitle>Reviews come from verified residents</AlertTitle>
            <AlertDescription>
              Only students with a paid or completed stay at this hostel can review it. Once your
              payment is confirmed, the review form appears here.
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
            This hostel is new — there are no reviews yet. Be the first to write one after your stay.
          </p>
        ) : (
          <ul className="flex flex-col gap-4">
            {reviews.map((review) => {
              const student = findUser(state, review.studentId)
              const isMine = currentUser?.id === review.studentId
              const isEditing = editingId === review.id

              return (
                <li key={review.id} className="rounded-2xl bg-card p-5 ring-1 ring-foreground/10">
                  {isEditing ? (
                    <form onSubmit={saveEdit} className="flex flex-col gap-4">
                      <RatingInput value={editRating} onChange={setEditRating} idPrefix="edit-review-rating" />
                      <Field>
                        <FieldLabel htmlFor="edit-review-comment" className="sr-only">
                          Edit your review
                        </FieldLabel>
                        <Textarea
                          id="edit-review-comment"
                          value={editComment}
                          onChange={(event) => setEditComment(event.target.value)}
                          rows={3}
                          maxLength={600}
                          className="rounded-xl"
                        />
                      </Field>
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
                          <UserAvatar name={student?.name ?? 'Student'} />
                          <div>
                            <p className="text-sm font-medium">{student?.name ?? 'Student'}</p>
                            <p className="text-xs text-muted-foreground">
                              {student?.university ?? 'Verified resident'} · {timeAgo(review.createdAt)}
                            </p>
                          </div>
                        </div>
                        <RatingStars value={review.rating} />
                      </div>
                      <p className="mt-3 text-sm/relaxed text-foreground">{review.comment}</p>
                      {isMine && (
                        <div className="mt-3 flex justify-end gap-1">
                          <Button variant="ghost" size="sm" onClick={() => startEdit(review.id)}>
                            <PencilIcon data-icon="inline-start" />
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => setDeleteId(review.id)}
                          >
                            <Trash2Icon data-icon="inline-start" />
                            Delete
                          </Button>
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
            <AlertDialogTitle>Delete your review?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes your rating and comment from this hostel permanently in this demo session.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep review</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (deleteId) actions.deleteReview(deleteId)
                setDeleteId(null)
              }}
            >
              Delete review
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
