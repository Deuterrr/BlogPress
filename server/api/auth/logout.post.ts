/** Clears the encrypted HTTP-only session cookie for the current user. */
export default defineEventHandler(async (event) => {
  await clearUserSession(event)
  return { ok: true }
})
