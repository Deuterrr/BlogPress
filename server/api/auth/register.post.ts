/** Registers a new BlogPress user in Neon and issues an encrypted HTTP-only session cookie. */
import { eq } from 'drizzle-orm'
import { getDb, schema } from '../../db'
import type { UserProfileDto } from '~~/shared/types/blog'
import { registerSchema } from '~~/shared/validation/auth'

export default defineEventHandler(async (event): Promise<UserProfileDto> => {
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

  const [created] = await db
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
