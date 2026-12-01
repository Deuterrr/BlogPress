/**
 * Re-issues a verification email for an unverified viewer submission matching post ID and email.
 */
import { and, eq } from 'drizzle-orm'
import { ACTIVE_BLOG_FILTER, getDb, schema } from '../../db'
import { enforceRateLimit } from '../../utils/rateLimit'
import { issueViewerVerificationEmail } from '../../utils/verification'
import type { ViewerPostSubmitResponseDto } from '~~/shared/types/blog'
import { resendVerificationSchema } from '~~/shared/validation/blog'

const FIFTEEN_MINUTES_MS = 15 * 60 * 1000

export default defineEventHandler(async (event): Promise<ViewerPostSubmitResponseDto> => {
  enforceRateLimit(event, {
    bucket: 'viewer-resend',
    max: 3,
    windowMs: FIFTEEN_MINUTES_MS,
  })

  const body = await readBody(event)
  const parsed = resendVerificationSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Invalid resend payload.',
    })
  }

  const email = parsed.data.email.toLowerCase()
  const db = getDb()

  const post = await db.query.blogs.findFirst({
    where: and(
      eq(schema.blogs.id, parsed.data.postId),
      eq(schema.blogs.source, 'viewer'),
      eq(schema.blogs.submitterEmail, email),
      eq(schema.blogs.isVerified, false),
      ACTIVE_BLOG_FILTER,
    ),
    columns: {
      id: true,
      title: true,
      submitterName: true,
    },
  })

  if (!post) {
    throw createError({
      statusCode: 404,
      statusMessage: 'No unverified viewer submission matches that post and email.',
    })
  }

  return issueViewerVerificationEmail(db, {
    blogId: post.id,
    email,
    submitterName: post.submitterName ?? 'Campus Contributor',
    postTitle: post.title,
    message: 'A new verification email has been sent.',
  })
})
