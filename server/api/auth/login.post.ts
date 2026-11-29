/** Authenticates an existing user against Neon and sets an encrypted HTTP-only session. */
import { eq } from 'drizzle-orm'
import { getDb, schema } from '../../db'
import type { UserProfileDto } from '~~/shared/types/blog'
import { loginSchema } from '~~/shared/validation/auth'

export default defineEventHandler(async (event): Promise<UserProfileDto> => {
  const body = await readBody(event)
  const parsed = loginSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Invalid login payload',
    })
  }

  const email = parsed.data.email.toLowerCase()
  const db = getDb()

  const user = await db.query.users.findFirst({
    where: eq(schema.users.email, email),
  })

  // SECURITY: Return the same 401 response for missing accounts and wrong passwords
  // so login failures do not reveal whether an email is registered.
  if (!user || !(await verifyPassword(user.passwordHash, parsed.data.password))) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Invalid email or password.',
    })
  }

  await setUserSession(event, {
    user: {
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
    },
  })

  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt.toISOString(),
  }
})
