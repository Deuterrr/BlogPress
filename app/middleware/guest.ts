/** Redirects already authenticated users away from login and registration pages. */
export default defineNuxtRouteMiddleware(async () => {
  const { loggedIn, initialized, fetchUser } = useAuth()
  if (!initialized.value) {
    await fetchUser()
  }

  if (loggedIn.value) {
    return navigateTo('/dashboard')
  }
})
