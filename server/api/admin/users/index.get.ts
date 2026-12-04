/** Lists all registered users (Super Admin & Authors) with credentials stripped. */
import { desc } from 'drizzle-orm'
import { getDb } from '../../../db'
import { requireRole, serializeUserProfile, USER_PUBLIC_COLUMNS } from '../../../utils/auth'
import type { AuthorApplicationDto } from '~~/shared/types/blog'

export default defineEventHandler(async (event): Promise<AuthorApplicationDto[]> => {
  await requireRole(event, ['super_admin'])

  const db = getDb()
  const rows = await db.query.users.findMany({
    orderBy: (users) => [desc(users.createdAt)],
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
