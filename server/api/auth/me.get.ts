/** Returns the current authenticated user state from the httpOnly JWT cookie. */
import { getAuthUser } from '../../utils/auth'
import type { AuthSessionResponseDto } from '~~/shared/types/blog'

export default defineEventHandler(async (event): Promise<AuthSessionResponseDto> => {
  const user = await getAuthUser(event)

  return {
    authenticated: Boolean(user),
    user,
  }
})
