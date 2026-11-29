/** Registers a new BlogPress user in Neon and issues an encrypted HTTP-only session cookie. */
import { eq } from 'drizzle-orm'
import { getDb, schema } from '../../db'
import { enforceRateLimit } from '../../utils/rateLimit'
import type { UserProfileDto } from '~~/shared/types/blog'
import { registerSchema } from '~~/shared/validation/auth'

function isPostgresUniqueViolation(err: unknown): boolean {
  const pgErr = err as { code?: string; cause?: { code?: string } }
  return pgErr?.code === '23505' || pgErr?.cause?.code === '23505'
}

export default defineEventHandler(async (event): Promise<UserProfileDto> => {
  enforceRateLimit(event, {
    keyPrefix: 'auth-register',
    maxRequests: 5,
    windowMs: 60_000,
  })

  const body = await readBody(event)
  const parsed = registerSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Invalid registration payload',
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

  const passwordHash = await hashPassword(parsed.data.password)

  let created:
    | {
        id: string
        email: string
        displayName: string | null
        avatarUrl: string | null
        createdAt: Date
      }
    | undefined

  try {
    const inserted = await db
      .insert(schema.users)
      .values({
        email,
        passwordHash,
        displayName: parsed.data.displayName || null,
      })
      .returning({
        id: schema.users.id,
        email: schema.users.email,
        displayName: schema.users.displayName,
        avatarUrl: schema.users.avatarUrl,
        createdAt: schema.users.createdAt,
      })
    created = inserted[0]
  } catch (err) {
    // Convert concurrent duplicate-email inserts (PG 23505) to clean HTTP 409.
    if (isPostgresUniqueViolation(err)) {
      throw createError({
        statusCode: 409,
        statusMessage: 'Email is already registered.',
      })
    }
    throw err
  }

  if (!created) {
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to create user account.',
    })
  }

  await setUserSession(event, {
    user: {
      id: created.id,
      email: created.email,
      displayName: created.displayName,
      avatarUrl: created.avatarUrl,
    },
  })

  setResponseStatus(event, 201)

  return {
    id: created.id,
    email: created.email,
    displayName: created.displayName,
    avatarUrl: created.avatarUrl,
    createdAt: created.createdAt.toISOString(),
  }
})
