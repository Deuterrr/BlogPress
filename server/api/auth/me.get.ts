/** Returns the authenticated user's profile with credential fields stripped. */
import { eq } from 'drizzle-orm'
import { getDb, schema } from '../../db'
import type { UserProfileDto } from '~~/shared/types/blog'

export default defineEventHandler(async (event): Promise<UserProfileDto> => {
  const session = await requireUserSession(event)
  const db = getDb()

  // SECURITY: Explicitly project safe columns so passwordHash never leaves Neon.
  const user = await db.query.users.findFirst({
    where: eq(schema.users.id, session.user.id),
    columns: {
      id: true,
      email: true,
      displayName: true,
      avatarUrl: true,
      createdAt: true,
    },
  })

  if (!user) {
    throw createError({
      statusCode: 404,
      statusMessage: 'User account not found.',
    })
  }

  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    avatarUrl: user.avatarUrl,
    createdAt: user.createdAt.toISOString(),
  }
})
