/** Shared Zod schemas enforcing bounded blog CRUD, viewer submissions, and search inputs. */
import { z } from 'zod'

// Caps query length and page size so malformed requests short-circuit before
// hitting Neon PostgreSQL or a downstream search cluster.
export const MAX_SEARCH_QUERY_LENGTH = 200
export const DEFAULT_SEARCH_LIMIT = 20
export const MAX_SEARCH_LIMIT = 50

const optionalImageSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === '' || val.startsWith('https://') || val.startsWith('http://'),
    'Image must be a valid http(s) URL',
  )
  .default('')

export const createBlogSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  description: z.string().trim().max(500).default(''),
  content: z.string().trim().min(1, 'Content is required'),
  image: optionalImageSchema,
  tags: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
})

export const updateBlogSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  description: z.string().trim().max(500).default(''),
  content: z.string().trim().min(1, 'Content is required'),
  image: optionalImageSchema,
  tags: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
})

export const createViewerPostSchema = z.object({
  submitterName: z.string().trim().min(2, 'Your name is required').max(80),
  submitterEmail: z
    .string()
    .trim()
    .email('Please enter a valid email for verification')
    .max(255),
  submitterOrg: z.string().trim().max(120).default(''),
  title: z.string().trim().min(1, 'Title is required').max(200),
  description: z.string().trim().max(500).default(''),
  content: z.string().trim().min(1, 'Content is required'),
  image: optionalImageSchema,
  tags: z.array(z.string().trim().min(1).max(60)).max(20).default([]),
  // Honeypot field: automated bots often populate hidden inputs whereas humans leave it blank.
  website: z.string().max(0).optional().default(''),
})

export const publishBlogSchema = z.object({
  status: z.enum(['published', 'draft']).default('published'),
})

export const uuidParamSchema = z.string().uuid('Invalid blog ID')

export const verifyPostTokenSchema = z.object({
  token: z.string().trim().min(32, 'Invalid verification token').max(128),
})

export const resendVerificationSchema = z.object({
  postId: uuidParamSchema,
  email: z.string().trim().email('Please enter a valid email address'),
})

export const searchQuerySchema = z.object({
  query: z.string().trim().max(MAX_SEARCH_QUERY_LENGTH).default(''),
  tag: z.string().trim().max(60).optional(),
  limit: z.coerce.number().int().min(1).max(MAX_SEARCH_LIMIT).default(DEFAULT_SEARCH_LIMIT),
  offset: z.coerce.number().int().min(0).max(1000).default(0),
})

export type CreateBlogInput = z.infer<typeof createBlogSchema>
export type UpdateBlogInput = z.infer<typeof updateBlogSchema>
export type CreateViewerPostInput = z.infer<typeof createViewerPostSchema>
export type PublishBlogInput = z.infer<typeof publishBlogSchema>
export type VerifyPostTokenInput = z.infer<typeof verifyPostTokenSchema>
export type ResendVerificationInput = z.infer<typeof resendVerificationSchema>
export type SearchQueryInput = z.infer<typeof searchQuerySchema>
