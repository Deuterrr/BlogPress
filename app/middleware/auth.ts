/** Protects authenticated routes by redirecting unauthenticated visitors to /login. */
export default defineNuxtRouteMiddleware(async () => {
  const { loggedIn, initialized, fetchUser } = useAuth()
  if (!initialized.value) {
    await fetchUser()
  }

  if (!loggedIn.value) {
    return navigateTo('/login')
  }
})
