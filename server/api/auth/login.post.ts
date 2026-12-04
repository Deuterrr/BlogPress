/**
 * Authenticates an approved user against Neon and issues an httpOnly JWT cookie.
 */
import { eq } from 'drizzle-orm'
import { getDb, schema } from '../../db'
import { serializeUserProfile, setAuthCookie } from '../../utils/auth'
import { signAuthToken } from '../../utils/jwt'
import { verifyScryptPassword } from '../../utils/password'
import type { UserProfileDto } from '~~/shared/types/blog'
import { loginSchema } from '~~/shared/validation/auth'

export default defineEventHandler(async (event): Promise<UserProfileDto> => {
  const body = await readBody(event)
  const parsed = loginSchema.safeParse(body)

  if (!parsed.success) {
    throw createError({
      statusCode: 400,
      statusMessage: parsed.error.issues[0]?.message || 'Invalid login payload.',
    })
  }

  const email = parsed.data.email.toLowerCase()
  const db = getDb()

  const user = await db.query.users.findFirst({
    where: eq(schema.users.email, email),
  })

  // SECURITY: Return identical 401 responses for unknown emails and wrong passwords
  // so login failures never enumerate registered accounts.
  if (!user || !verifyScryptPassword(user.passwordHash, parsed.data.password)) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Invalid email or password.',
    })
  }

  if (user.approvalStatus === 'pending') {
    throw createError({
      statusCode: 403,
      statusMessage: 'Your author application is still pending Super Admin approval.',
    })
  }

  if (user.approvalStatus === 'rejected') {
    throw createError({
      statusCode: 403,
      statusMessage: 'Your author application was rejected. Please contact the editorial team.',
    })
  }

  const token = await signAuthToken({
    sub: user.id,
    email: user.email,
    role: user.role,
  })
  setAuthCookie(event, token)

  return serializeUserProfile(user)
})
