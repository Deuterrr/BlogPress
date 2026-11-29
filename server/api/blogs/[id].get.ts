/** Fetches a single active blog post by UUID, returning 404 for missing or soft-deleted posts. */
import { getDb } from '../../db'
import { fetchActiveBlogById } from '../../utils/blogs'
import type { BlogDto } from '~~/shared/types/blog'
import { uuidParamSchema } from '~~/shared/validation/blog'

export default defineEventHandler(async (event): Promise<BlogDto> => {
  const parsedId = uuidParamSchema.safeParse(getRouterParam(event, 'id'))
  if (!parsedId.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid blog ID.',
    })
  }

  const db = getDb()
  const blog = await fetchActiveBlogById(db, parsedId.data)

  if (!blog) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Blog post not found.',
    })
  }

  return blog
})
