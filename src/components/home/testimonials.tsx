import { RatingStars } from '@/components/shared/rating-stars'
import { UserAvatar } from '@/components/shared/user-avatar'
import type { Review } from '@/lib/types'

export function Testimonials({ reviews }: { reviews: Review[] }) {
  if (!reviews.length) return null

  return (
    <section aria-labelledby="reviews-heading" className="py-14 sm:py-18">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold tracking-[0.16em] text-primary uppercase">
            From the noticeboard
          </p>
          <h2
            id="reviews-heading"
            className="font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl"
          >
            Written by students who actually moved in.
          </h2>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {reviews.map((review) => (
            <figure
              key={review.id}
              className="flex flex-col gap-4 rounded-2xl bg-card p-5 ring-1 ring-foreground/10"
            >
              <RatingStars value={review.rating} size="md" />
              <blockquote className="text-[0.95rem]/relaxed text-foreground">
                &ldquo;{review.comment}&rdquo;
              </blockquote>
              <figcaption className="mt-auto flex items-center gap-3 border-t border-border/70 pt-4">
                <UserAvatar
                  name={review.student?.fullName ?? 'Student'}
                  src={review.student?.profilePhoto}
                  className="size-9"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {review.student?.fullName ?? 'Student'}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {review.hostel?.name ?? 'Verified hostel'}
                  </p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
