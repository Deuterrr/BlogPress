/** Creates a new blog post authored by the currently authenticated user. */
import { getDb, schema } from '../../db'
import { fetchActiveBlogById, syncBlogTags } from '../../utils/blogs'
import { createBlogSchema } from '~~/shared/validation/blog'

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const body = await readBody(event)
  const parsed = createBlogSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Invalid blog post payload',
    })
  }

  const db = getDb()

  const [inserted] = await db
    .insert(schema.blogs)
    .values({
      title: parsed.data.title,
      description: parsed.data.description,
      content: parsed.data.content,
      imageUrl: parsed.data.image,
      authorId: session.user.id,
    })
    .returning({ id: schema.blogs.id })

  if (!inserted) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to create blog post.',
    })
  }

  if (parsed.data.tags.length > 0) {
    await syncBlogTags(db, inserted.id, parsed.data.tags)
  }

  const blog = await fetchActiveBlogById(db, inserted.id)
  setResponseStatus(event, 201)

  return {
    id: inserted.id,
    blog,
  }
})
