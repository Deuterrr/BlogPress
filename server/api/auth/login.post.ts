/** Authenticates an existing user against Neon and sets an encrypted HTTP-only session. */
import { eq } from 'drizzle-orm'
import { getDb, schema } from '../../db'
import { enforceRateLimit } from '../../utils/rateLimit'
import type { UserProfileDto } from '~~/shared/types/blog'
import { loginSchema } from '~~/shared/validation/auth'

let dummyHashPromise: Promise<string> | null = null

// Lazily computes a sentinel scrypt hash so missing accounts still pay the
// same verification cost as registered emails, blocking timing enumeration.
function getDummyPasswordHash(): Promise<string> {
  if (!dummyHashPromise) {
    dummyHashPromise = hashPassword('blogpress-timing-equalization-sentinel')
  }
  return dummyHashPromise
}

export default defineEventHandler(async (event): Promise<UserProfileDto> => {
  enforceRateLimit(event, {
    keyPrefix: 'auth-login',
    maxRequests: 10,
    windowMs: 60_000,
  })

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

  // SECURITY: Always run scrypt verification and return an identical 401 so
  // response timing and error messages never reveal whether an email exists.
  const targetHash = user?.passwordHash ?? (await getDummyPasswordHash())
  const isValidPassword = await verifyPassword(targetHash, parsed.data.password)

  if (!user || !isValidPassword) {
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
