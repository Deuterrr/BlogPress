/**
 * Lists author registration applications for Super Admin review.
 * Supports optional `?status=pending|approved|rejected|all` query filtering.
 */
import { and, desc, eq } from 'drizzle-orm'
import { getDb, schema } from '../../../db'
import { requireRole, serializeUserProfile, USER_PUBLIC_COLUMNS } from '../../../utils/auth'
import type { ApprovalStatus, AuthorApplicationDto } from '~~/shared/types/blog'

const VALID_STATUSES: readonly ApprovalStatus[] = ['pending', 'approved', 'rejected']

export default defineEventHandler(async (event): Promise<AuthorApplicationDto[]> => {
  await requireRole(event, ['super_admin'])

  const rawStatus = String(getQuery(event).status ?? 'all').toLowerCase()
  const statusFilter = VALID_STATUSES.includes(rawStatus as ApprovalStatus)
    ? (rawStatus as ApprovalStatus)
    : null

  const db = getDb()
  const whereClause = statusFilter
    ? and(eq(schema.users.role, 'author'), eq(schema.users.approvalStatus, statusFilter))
    : eq(schema.users.role, 'author')

  const rows = await db.query.users.findMany({
    where: whereClause,
    orderBy: [desc(schema.users.createdAt)],
    columns: {
      ...USER_PUBLIC_COLUMNS,
      applicationReason: true,
      reviewedAt: true,
    },
  })

  return rows.map((row) => ({
    ...serializeUserProfile(row),
    applicationReason: row.applicationReason,
    reviewedAt: row.reviewedAt ? row.reviewedAt.toISOString() : null,
  }))
})
