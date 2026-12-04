/**
 * Issues single-use SHA-256 verification tokens and sends viewer confirmation emails.
 */
import { createHash, randomBytes } from 'node:crypto'
import type { BlogPressDb } from '../db'
import { schema } from '../db'
import { sendViewerPostVerificationEmail } from './mailer'
import type { ViewerPostSubmitResponseDto } from '~~/shared/types/blog'

const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000 // 24 hours

export function hashVerificationToken(rawToken: string): string {
  return createHash('sha256').update(rawToken).digest('hex')
}

/**
 * Persists a hashed 24-hour verification token and sends the confirmation email.
 */
export async function issueViewerVerificationEmail(
  db: BlogPressDb,
  params: {
    blogId: string
    email: string
    submitterName: string
    postTitle: string
    message: string
  },
): Promise<ViewerPostSubmitResponseDto> {
  const rawToken = randomBytes(32).toString('hex')
  const tokenHash = hashVerificationToken(rawToken)
  const expiresAt = new Date(Date.now() + VERIFICATION_TTL_MS)

  await db.insert(schema.postEmailVerifications).values({
    blogId: params.blogId,
    email: params.email,
    tokenHash,
    expiresAt,
  })

  const config = useRuntimeConfig()
  const baseUrl = (config.public.appUrl || process.env.APP_URL || 'http://localhost:3000').replace(
    /\/+$/,
    '',
  )
  const verifyUrl = `${baseUrl}/verify-post?token=${rawToken}`

  const delivery = await sendViewerPostVerificationEmail({
    to: params.email,
    submitterName: params.submitterName,
    postTitle: params.postTitle,
    verifyUrl,
  })

  return {
    ok: true,
    id: params.blogId,
    email: params.email,
    deliveryMode: delivery.provider,
    message: params.message,
    // Expose clickable link in API response only during local dev console fallback.
    devVerifyUrl: import.meta.dev && delivery.provider === 'console' ? verifyUrl : undefined,
  }
}
