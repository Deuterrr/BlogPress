/** Lists active (non-deleted) blog posts newest-first from Neon PostgreSQL. */
import { getDb } from '../../db'
import { fetchActiveBlogs } from '../../utils/blogs'
import type { BlogDto } from '~~/shared/types/blog'

export default defineEventHandler(async (): Promise<BlogDto[]> => {
  const db = getDb()
  return fetchActiveBlogs(db)
})
