/**
 * Bounded search endpoint over active blog posts.
 * Validates query length and pagination caps before hitting Neon PostgreSQL.
 */
import { getDb } from '../db'
import { searchActiveBlogs } from '../utils/blogs'
import type { BlogDto } from '~~/shared/types/blog'
import { searchQuerySchema } from '~~/shared/validation/blog'

export default defineEventHandler(async (event): Promise<BlogDto[]> => {
  const rawQuery = getQuery(event)
  const parsed = searchQuerySchema.safeParse(rawQuery)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Invalid search parameters',
    })
  }

  // Short-circuit empty searches so blank requests never dispatch unnecessary DB queries.
  if (!parsed.data.query && !parsed.data.tag) {
    return []
  }

  const db = getDb()
  return searchActiveBlogs(db, parsed.data)
})
