/** Updates an active blog post after verifying server-side author ownership. */
import { and, eq } from 'drizzle-orm'
import { ACTIVE_BLOG_FILTER, getDb, schema } from '../../db'
import { fetchActiveBlogById, syncBlogTags } from '../../utils/blogs'
import { updateBlogSchema, uuidParamSchema } from '~~/shared/validation/blog'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const parsedId = uuidParamSchema.safeParse(getRouterParam(event, 'id'))

  if (!parsedId.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid blog ID.',
    })
  }

  const body = await readBody(event)
  const parsedBody = updateBlogSchema.safeParse(body)

  if (!parsedBody.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsedBody.error.issues[0]?.message || 'Invalid update payload',
    })
  }

  const db = getDb()

  const existing = await db.query.blogs.findFirst({
    where: and(eq(schema.blogs.id, parsedId.data), ACTIVE_BLOG_FILTER),
    columns: { id: true, authorId: true },
  })

  // SECURITY: Enforce author ownership on the server before mutating content.
  if (!existing || existing.authorId !== session.user.id) {
    throw createError({
      statusCode: 403,
      statusMessage: 'You are not authorized to edit this blog post.',
    })
  }

  await db
    .update(schema.blogs)
    .set({
      title: parsedBody.data.title,
      description: parsedBody.data.description,
      content: parsedBody.data.content,
      imageUrl: parsedBody.data.image,
      editedAt: new Date(),
    })
    .where(eq(schema.blogs.id, parsedId.data))

  await syncBlogTags(db, parsedId.data, parsedBody.data.tags)

  return fetchActiveBlogById(db, parsedId.data)
})
