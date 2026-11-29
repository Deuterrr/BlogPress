/** Hydrates JWT cookie authentication state once per SSR/client app lifecycle. */
export default defineNuxtPlugin(async () => {
  const { fetchUser } = useAuth()
  await fetchUser()
})
