/**
 * Fetches a single active blog post by UUID.
 * Public callers see only published posts; drafts are visible strictly to their author or Super Admin.
 */
import { getDb } from '../../db'
import { getAuthUser } from '../../utils/auth'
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

  // SECURITY: Return 404 rather than 403 for unauthorized draft previews so
  // existence of unpublished or unverified submissions is never leaked.
  if (blog.status !== 'published') {
    const authUser = await getAuthUser(event)
    const canViewDraft = Boolean(
      authUser && (authUser.role === 'super_admin' || blog.author.id === authUser.id),
    )

    if (!canViewDraft) {
      throw createError({
        statusCode: 404,
        statusMessage: 'Blog post not found.',
      })
    }
  }

  return blog
})
