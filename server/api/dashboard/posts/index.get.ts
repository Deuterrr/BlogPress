/**
 * Lists dashboard posts with Option B RBAC scoping:
 * Super Admin sees all posts (Authors & Viewers); Authors see only their own posts.
 */
import { getDb } from '../../../db'
import { requireAuth } from '../../../utils/auth'
import { fetchDashboardBlogs } from '../../../utils/blogs'
import type { BlogDto, PostSource, PostStatus } from '~~/shared/types/blog'

export default defineEventHandler(async (event): Promise<BlogDto[]> => {
  const user = await requireAuth(event)
  const query = getQuery(event)

  const rawStatus = String(query.status ?? 'all').toLowerCase()
  const status: PostStatus | 'all' =
    rawStatus === 'draft' || rawStatus === 'published' ? rawStatus : 'all'

  const rawVerified = String(query.verified ?? 'all').toLowerCase()
  const verified: boolean | 'all' =
    rawVerified === 'true' ? true : rawVerified === 'false' ? false : 'all'

  const rawSource = String(query.source ?? 'all').toLowerCase()
  const source: PostSource | 'all' =
    rawSource === 'author' || rawSource === 'viewer' ? rawSource : 'all'

  const db = getDb()
  return fetchDashboardBlogs(db, {
    viewerRole: user.role,
    userId: user.id,
    status,
    verified,
    source,
  })
})
