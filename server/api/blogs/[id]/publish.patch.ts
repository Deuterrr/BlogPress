/**
 * Publishes or reverts a blog post between draft and published states.
 * Enforces ownership/Super Admin authorization and blocks unverified viewer posts.
 */
import { and, eq } from 'drizzle-orm'
import { ACTIVE_BLOG_FILTER, getDb, schema } from '../../../db'
import { requireAuth } from '../../../utils/auth'
import { fetchActiveBlogById } from '../../../utils/blogs'
import type { BlogDto } from '~~/shared/types/blog'
import { publishBlogSchema, uuidParamSchema } from '~~/shared/validation/blog'

export default defineEventHandler(async (event): Promise<BlogDto> => {
  const user = await requireAuth(event)
  const parsedId = uuidParamSchema.safeParse(getRouterParam(event, 'id'))

  if (!parsedId.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid blog ID.',
    })
  }

  const rawBody = await readBody(event).catch(() => ({}))
  const parsedBody = publishBlogSchema.safeParse(rawBody ?? {})
  if (!parsedBody.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsedBody.error.issues[0]?.message || 'Invalid publish status payload.',
    })
  }

  const db = getDb()
  const existing = await db.query.blogs.findFirst({
    where: and(eq(schema.blogs.id, parsedId.data), ACTIVE_BLOG_FILTER),
    columns: {
      id: true,
      authorId: true,
      status: true,
      source: true,
      isVerified: true,
    },
  })

  if (!existing) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Blog post not found.',
    })
  }

  const canPublish = user.role === 'super_admin' || existing.authorId === user.id
  if (!canPublish) {
    throw createError({
      statusCode: 403,
      statusMessage: 'You are not authorized to publish this post.',
    })
  }

  const targetStatus = parsedBody.data.status
  const now = new Date()

  if (targetStatus === 'published') {
    // SECURITY: Viewer submissions must prove email ownership before any Super Admin
    // can promote them to the public campus feed.
    if (!existing.isVerified) {
      throw createError({
        statusCode: 400,
        statusMessage: 'This post must be verified via email before it can be published.',
      })
    }

    await db
      .update(schema.blogs)
      .set({
        status: 'published',
        publishedAt: now,
        publishedBy: user.id,
        postedAt: now,
        editedAt: now,
      })
      .where(eq(schema.blogs.id, existing.id))
  } else {
    await db
      .update(schema.blogs)
      .set({
        status: 'draft',
        editedAt: now,
      })
      .where(eq(schema.blogs.id, existing.id))
  }

  const updated = await fetchActiveBlogById(db, existing.id)
  if (!updated) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to reload updated blog post.',
    })
  }

  return updated
})
