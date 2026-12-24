import { z } from 'zod'

export const loginSchema = z.object({
  email: z.email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
})

export const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(80),
    email: z.email('Enter a valid email address.'),
    gender: z.enum(['MALE', 'FEMALE'], {
      message: 'Please select your gender (Male or Female).',
    }),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters.')
      .max(72, 'Password is too long.'),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  })

export const verifyEmailSchema = z.object({
  email: z.email('Enter a valid email address.'),
  otp: z.string().regex(/^\d{6}$/, 'Enter a valid 6-digit OTP.'),
})

export const forgotPasswordSchema = z.object({
  email: z.email('Enter a valid email address.'),
})

export const resetPasswordSchema = z
  .object({
    email: z.email('Enter a valid email address.'),
    otp: z.string().regex(/^\d{6}$/, 'Enter a valid 6-digit OTP.'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters.')
      .max(72),
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  })

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(80),
  phoneNumber: z.string().trim().max(25).optional(),
  university: z.string().trim().max(150).optional(),
  address: z.string().trim().max(240).optional(),
  profession: z.string().trim().max(80).optional(),
  bio: z.string().trim().max(500).optional(),
  gender: z.enum(['MALE', 'FEMALE', 'OTHER', '']).optional(),
})

export const changePasswordSchema = z
  .object({
    oldPassword: z.string().min(1, 'Enter your current password.'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters.').max(72),
    confirmPassword: z.string().min(1, 'Please confirm your new password.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'New passwords do not match.',
    path: ['confirmPassword'],
  })

export const hostelSchema = z.object({
  name: z.string().trim().min(3, 'Give the hostel a name (3+ characters).').max(120),
  description: z.string().trim().min(20, 'Describe the hostel in at least 20 characters.').max(1500),
  address: z.string().trim().min(5, 'Add the street address.').max(240),
  area: z.string().trim().min(2, 'Add the area or neighbourhood.').max(80),
  city: z.string().trim().min(2, 'Select a city.').max(80),
  genderType: z.enum(['MALE', 'FEMALE', 'OTHER']),
  amenities: z.array(z.string()).min(1, 'Pick at least one amenity.'),
  isPublished: z.boolean().optional(),
})

export const roomSchema = z.object({
  roomNumber: z.string().trim().min(1, 'Room number is required.').max(20),
  floor: z.coerce.number().int().min(0, 'Floor must be 0 or higher.').max(30),
  isAc: z.boolean(),
  rentTaka: z.coerce.number().min(1000, 'Monthly rent must be at least ৳1,000.'),
  seats: z.coerce.number().int().min(1).max(10).optional(),
})

export const bookingSchema = z.object({
  seatId: z.string().uuid('Select a valid seat.'),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Pick a valid move-in date.'),
  months: z.coerce.number().int().min(1).max(12),
  note: z.string().trim().max(300).optional(),
})

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(12, 'Please write at least 12 characters.').max(600),
})
