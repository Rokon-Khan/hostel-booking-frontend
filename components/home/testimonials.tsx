import { RatingStars } from '@/components/shared/rating-stars'
import { UserAvatar } from '@/components/shared/user-avatar'
import { getHostelRooms, getRoomSeats } from '@/lib/selectors'
import type { SeedData } from '@/lib/types'

const picks: Array<{ reviewId: string }> = [
  { reviewId: 'rv-8' },
  { reviewId: 'rv-14' },
  { reviewId: 'rv-4' },
]

export function Testimonials({ state }: { state: SeedData }) {
  const items = picks
    .map(({ reviewId }) => {
      const review = state.reviews.find((item) => item.id === reviewId)
      if (!review) return null
      const student = state.users.find((user) => user.id === review.studentId)
      const hostel = state.hostels.find((item) => item.id === review.hostelId)
      if (!student || !hostel) return null
      return { review, student, hostel }
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)

  if (!items.length) return null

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
          {items.map(({ review, student, hostel }) => (
            <figure
              key={review.id}
              className="flex flex-col gap-4 rounded-2xl bg-card p-5 ring-1 ring-foreground/10"
            >
              <RatingStars value={review.rating} size="md" />
              <blockquote className="text-[0.95rem]/relaxed text-foreground">
                &ldquo;{review.comment}&rdquo;
              </blockquote>
              <figcaption className="mt-auto flex items-center gap-3 border-t border-border/70 pt-4">
                <UserAvatar name={student.name} className="size-9" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{student.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{hostel.name}</p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

export function seatCountForHostel(state: SeedData, hostelId: string) {
  return getHostelRooms(state, hostelId).reduce(
    (total, room) => total + getRoomSeats(state, room.id).length,
    0,
  )
}
