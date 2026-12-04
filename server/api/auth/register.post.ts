/**
 * Submits an author registration application restricted to President University emails.
 * Persists the account in a pending state without issuing a session cookie.
 */
import { eq } from 'drizzle-orm'
import { getDb, schema } from '../../db'
import { serializeUserProfile, USER_RETURNING_FIELDS } from '../../utils/auth'
import { hashScryptPassword } from '../../utils/password'
import type { RegisterApplicationResponseDto } from '~~/shared/types/blog'
import { registerSchema } from '~~/shared/validation/auth'

export default defineEventHandler(async (event): Promise<RegisterApplicationResponseDto> => {
  const body = await readBody(event)
  const parsed = registerSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Invalid registration payload.',
    })
  }

  const email = parsed.data.email.toLowerCase()
  const db = getDb()

  const existing = await db.query.users.findFirst({
    where: eq(schema.users.email, email),
    columns: { id: true },
  })

  if (existing) {
    throw createError({
      statusCode: 409,
      statusMessage: 'Email is already registered.',
    })
  }

  const passwordHash = hashScryptPassword(parsed.data.password)

  const [created] = await db
    .insert(schema.users)
    .values({
      email,
      passwordHash,
      displayName: parsed.data.displayName,
      role: 'author',
      approvalStatus: 'pending',
      isVerified: false,
      authorCategory: parsed.data.authorCategory,
      organizationName: parsed.data.organizationName,
      applicationReason: parsed.data.applicationReason,
    })
    .returning(USER_RETURNING_FIELDS)

  if (!created) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to submit author application.',
    })
  }

  setResponseStatus(event, 201)

  return {
    ok: true,
    status: 'pending',
    message: 'Application submitted. A Super Admin must approve your account before you can log in.',
    user: serializeUserProfile(created),
  }
})
