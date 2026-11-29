/** Restricts administrative routes strictly to approved Super Admin accounts. */
export default defineNuxtRouteMiddleware(async () => {
  const { loggedIn, isSuperAdmin, initialized, fetchUser } = useAuth()
  if (!initialized.value) {
    await fetchUser()
  }

  if (!loggedIn.value) {
    return navigateTo('/login')
  }

  if (!isSuperAdmin.value) {
    return navigateTo('/dashboard')
  }
})
