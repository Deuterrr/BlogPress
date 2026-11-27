/**
 * Soft-deletes a blog post after verifying author ownership.
 * Retains the canonical row in Neon with deletedAt set so public reads exclude it.
 */
import { and, eq } from 'drizzle-orm'
import { ACTIVE_BLOG_FILTER, getDb, schema } from '../../db'
import { uuidParamSchema } from '~~/shared/validation/blog'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const parsedId = uuidParamSchema.safeParse(getRouterParam(event, 'id'))

  if (!parsedId.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid blog ID.',
    })
  }

  const db = getDb()

  const existing = await db.query.blogs.findFirst({
    where: and(eq(schema.blogs.id, parsedId.data), ACTIVE_BLOG_FILTER),
    columns: { id: true, authorId: true },
  })

  // SECURITY: Only the post author may soft-delete their published article.
  if (!existing || existing.authorId !== session.user.id) {
    throw createError({
      statusCode: 403,
      statusMessage: 'You are not authorized to delete this blog post.',
    })
  }

  await db
    .update(schema.blogs)
    .set({ deletedAt: new Date() })
    .where(eq(schema.blogs.id, parsedId.data))

  return { ok: true }
})
