/**
 * Consumes a viewer email verification token and marks the submitted post as verified.
 */
import { eq } from 'drizzle-orm'
import { getDb, schema } from '../../db'
import { hashVerificationToken } from '../../utils/verification'
import type { ViewerVerifyResponseDto } from '~~/shared/types/blog'
import { verifyPostTokenSchema } from '~~/shared/validation/blog'

export default defineEventHandler(async (event): Promise<ViewerVerifyResponseDto> => {
  const body = await readBody(event)
  const parsed = verifyPostTokenSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Invalid verification token.',
    })
  }

  const db = getDb()
  const tokenHash = hashVerificationToken(parsed.data.token)

  const record = await db.query.postEmailVerifications.findFirst({
    where: eq(schema.postEmailVerifications.tokenHash, tokenHash),
    with: {
      blog: {
        columns: {
          id: true,
          title: true,
          isVerified: true,
          deletedAt: true,
        },
      },
    },
  })

  if (!record || !record.blog || record.blog.deletedAt) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid or unknown verification link.',
    })
  }

  if (record.consumedAt || record.blog.isVerified) {
    return {
      ok: true,
      alreadyVerified: true,
      postId: record.blog.id,
      postTitle: record.blog.title,
      message: 'This post is already verified and ready for Super Admin review.',
    }
  }

  const now = new Date()
  if (record.expiresAt < now) {
    throw createError({
      statusCode: 410,
      statusMessage: 'This verification link has expired. Please request a new verification email.',
    })
  }

  await db
    .update(schema.postEmailVerifications)
    .set({ consumedAt: now })
    .where(eq(schema.postEmailVerifications.id, record.id))

  await db
    .update(schema.blogs)
    .set({
      isVerified: true,
      verifiedAt: now,
      editedAt: now,
    })
    .where(eq(schema.blogs.id, record.blog.id))

  return {
    ok: true,
    alreadyVerified: false,
    postId: record.blog.id,
    postTitle: record.blog.title,
    message: 'Email verified. Your post is now marked as Verified for Super Admin review.',
  }
})
