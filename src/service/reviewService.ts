'use server'

import {
  createData,
  deleteData,
  readPublicData,
  updateData,
} from './api'
import type { Review, ReviewListPayload } from '@/lib/types'

export async function getHostelReviews(hostelId: string, page = 1, limit = 20) {
  return readPublicData<ReviewListPayload>(
    `/hostels/${hostelId}/reviews`,
    [`hostel-reviews-${hostelId}`],
    { page, limit },
    false,
  )
}

export async function createHostelReview(
  hostelId: string,
  payload: { rating: number; comment: string },
) {
  return createData<Review>(
    `/hostels/${hostelId}/reviews`,
    payload,
    `/hostels/${hostelId}`,
  )
}

export async function updateReview(
  reviewId: string,
  hostelId: string,
  payload: { rating?: number; comment?: string },
) {
  return updateData<Review>('PATCH', `/reviews/${reviewId}`, payload, `/hostels/${hostelId}`)
}

export async function deleteReview(reviewId: string, hostelId: string) {
  return deleteData<null>(`/reviews/${reviewId}`, `/hostels/${hostelId}`)
}
