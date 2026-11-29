/** Shared Zod schemas for authentication, domain filtering, and author review payloads. */
import { z } from 'zod'

export const ALLOWED_REGISTER_EMAIL_DOMAINS = [
  'student.president.ac.id',
  'president.ac.id',
] as const

/**
 * Checks that an email belongs strictly to an approved President University domain.
 * Exact domain matching blocks lookalike domains such as fake-president.ac.id.
 */
export function isAllowedPresidentEmail(email: string): boolean {
  const normalized = email.trim().toLowerCase()
  const atIndex = normalized.lastIndexOf('@')
  if (atIndex <= 0) return false

  const domain = normalized.slice(atIndex + 1)
  return (ALLOWED_REGISTER_EMAIL_DOMAINS as readonly string[]).includes(domain)
}

export const registerSchema = z.object({
  displayName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(80, 'Full name must be at most 80 characters'),
  email: z
    .string()
    .trim()
    .email('Please enter a valid email address')
    .max(255)
    .refine(
      isAllowedPresidentEmail,
      'Only @student.president.ac.id or @president.ac.id emails can apply as an author.',
    ),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must be at most 128 characters'),
  authorCategory: z.enum(['dosen', 'organisasi', 'mahasiswa']),
  organizationName: z
    .string()
    .trim()
    .min(2, 'Organization or department name is required')
    .max(120, 'Organization name must be at most 120 characters'),
  applicationReason: z
    .string()
    .trim()
    .min(10, 'Please explain why you want to post (at least 10 characters)')
    .max(1000, 'Reason must be at most 1000 characters'),
})

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required').max(128),
})

export const reviewApplicationSchema = z.object({
  action: z.enum(['approve', 'reject']),
})

export type RegisterInput = z.infer<typeof registerSchema>
export type LoginInput = z.infer<typeof loginSchema>
export type ReviewApplicationInput = z.infer<typeof reviewApplicationSchema>
