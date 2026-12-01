/**
 * Returns role-scoped post and moderation summary counters for the dashboard overview.
 */
import { and, eq, sql } from 'drizzle-orm'
import { ACTIVE_BLOG_FILTER, getDb, schema } from '../../db'
import { requireAuth } from '../../utils/auth'
import type { DashboardSummaryDto } from '~~/shared/types/blog'

export default defineEventHandler(async (event): Promise<DashboardSummaryDto> => {
  const user = await requireAuth(event)
  const db = getDb()

  const blogScope =
    user.role === 'super_admin'
      ? ACTIVE_BLOG_FILTER
      : and(ACTIVE_BLOG_FILTER, eq(schema.blogs.authorId, user.id))

  const [postCounts] = await db
    .select({
      totalPosts: sql<number>`count(*)::int`,
      draftPosts: sql<number>`count(*) filter (where ${schema.blogs.status} = 'draft')::int`,
      publishedPosts: sql<number>`count(*) filter (where ${schema.blogs.status} = 'published')::int`,
      verifiedPosts: sql<number>`count(*) filter (where ${schema.blogs.isVerified} = true)::int`,
      unverifiedViewerPosts: sql<number>`count(*) filter (where ${schema.blogs.source} = 'viewer' and ${schema.blogs.isVerified} = false)::int`,
    })
    .from(schema.blogs)
    .where(blogScope)

  let pendingApplications = 0
  if (user.role === 'super_admin') {
    const [appCounts] = await db
      .select({
        pending: sql<number>`count(*)::int`,
      })
      .from(schema.users)
      .where(and(eq(schema.users.role, 'author'), eq(schema.users.approvalStatus, 'pending')))

    pendingApplications = appCounts?.pending ?? 0
  }

  return {
    totalPosts: postCounts?.totalPosts ?? 0,
    draftPosts: postCounts?.draftPosts ?? 0,
    publishedPosts: postCounts?.publishedPosts ?? 0,
    verifiedPosts: postCounts?.verifiedPosts ?? 0,
    unverifiedViewerPosts: postCounts?.unverifiedViewerPosts ?? 0,
    pendingApplications,
  }
})
