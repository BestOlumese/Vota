import { z } from 'zod'

export const POLL_TYPES = ['single', 'multiple', 'ranked', 'yesno', 'rating'] as const

export const createPollSchema = z
  .object({
    title: z.string().min(3, 'Title must be at least 3 characters').max(200),
    description: z.string().max(1000).optional(),
    type: z.enum(POLL_TYPES),
    options: z
      .array(z.string().min(1, 'Option cannot be empty').max(200))
      .max(20, 'Maximum 20 options')
      .optional(),
    startAt: z.coerce.date(),
    endAt: z.coerce.date(),
  })
  .superRefine((data, ctx) => {
    if (data.type !== 'yesno') {
      if (!data.options || data.options.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['options'],
          message: 'At least 2 options required',
        })
      }
    }
    if (data.endAt <= data.startAt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['endAt'],
        message: 'End date must be after start date',
      })
    }
  })

export const updatePollSchema = z
  .object({
    title: z.string().min(3, 'Title must be at least 3 characters').max(200),
    description: z.string().max(1000).optional(),
    options: z
      .array(z.string().min(1, 'Option cannot be empty').max(200))
      .max(20)
      .optional(),
    startAt: z.coerce.date(),
    endAt: z.coerce.date(),
  })
  .refine((data) => data.endAt > data.startAt, {
    message: 'End date must be after start date',
    path: ['endAt'],
  })

export const castVoteSchema = z.object({
  pollId: z.string().uuid(),
  selections: z
    .array(
      z.object({
        optionId: z.string().uuid(),
        rank: z.number().optional(),
        rating: z.number().min(1).max(5).optional(),
      })
    )
    .min(1),
})

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export const registerSchema = z
  .object({
    name: z.string().min(2, 'Name must be at least 2 characters').max(100),
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })
