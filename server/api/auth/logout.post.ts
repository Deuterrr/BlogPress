/** Clears the httpOnly JWT authentication cookie for the current user. */
import { clearAuthCookie } from '../../utils/auth'

export default defineEventHandler(async (event) => {
  clearAuthCookie(event)
  return { ok: true }
})
