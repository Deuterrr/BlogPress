/**
 * Approves or rejects a pending author registration application (Super Admin only).
 * Approved authors immediately receive verified status.
 */
import { and, eq } from 'drizzle-orm'
import { getDb, schema } from '../../../db'
import { requireRole, serializeUserProfile, USER_RETURNING_FIELDS } from '../../../utils/auth'
import type { AuthorApplicationDto } from '~~/shared/types/blog'
import { reviewApplicationSchema } from '~~/shared/validation/auth'
import { uuidParamSchema } from '~~/shared/validation/blog'

export default defineEventHandler(async (event): Promise<AuthorApplicationDto> => {
  const admin = await requireRole(event, ['super_admin'])

  const parsedId = uuidParamSchema.safeParse(getRouterParam(event, 'id'))
  if (!parsedId.success) {
    throw createError({
      statusCode: 400,
      statusMessage: 'Invalid user ID.',
    })
  }

  const body = await readBody(event)
  const parsedBody = reviewApplicationSchema.safeParse(body)
  if (!parsedBody.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsedBody.error.issues[0]?.message || 'Invalid review action.',
    })
  }

  const db = getDb()
  const target = await db.query.users.findFirst({
    where: and(eq(schema.users.id, parsedId.data), eq(schema.users.role, 'author')),
    columns: { id: true },
  })

  if (!target) {
    throw createError({
      statusCode: 404,
      statusMessage: 'Author application not found.',
    })
  }

  const isApprove = parsedBody.data.action === 'approve'
  const now = new Date()

  const [updated] = await db
    .update(schema.users)
    .set({
      approvalStatus: isApprove ? 'approved' : 'rejected',
      isVerified: isApprove,
      reviewedBy: admin.id,
      reviewedAt: now,
      updatedAt: now,
    })
    .where(eq(schema.users.id, parsedId.data))
    .returning({
      ...USER_RETURNING_FIELDS,
      applicationReason: schema.users.applicationReason,
      reviewedAt: schema.users.reviewedAt,
    })

  if (!updated) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to update application status.',
    })
  }

  return {
    ...serializeUserProfile(updated),
    applicationReason: updated.applicationReason,
    reviewedAt: updated.reviewedAt ? updated.reviewedAt.toISOString() : null,
  }
})
