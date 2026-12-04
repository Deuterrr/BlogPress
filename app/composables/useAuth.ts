/**
 * Shared client and SSR authentication state backed by httpOnly JWT cookies.
 * Uses useRequestFetch so SSR renders forward incoming cookie headers automatically.
 */
import type { AuthSessionResponseDto, UserProfileDto } from '~~/shared/types/blog'
import type { LoginInput } from '~~/shared/validation/auth'

export function useAuth() {
  const user = useState<UserProfileDto | null>('auth:user', () => null)
  const initialized = useState<boolean>('auth:initialized', () => false)

  const loggedIn = computed(() => Boolean(user.value))
  const isSuperAdmin = computed(() => user.value?.role === 'super_admin')
  const isAuthor = computed(() => user.value?.role === 'author')

  async function fetchUser(force = false): Promise<UserProfileDto | null> {
    if (initialized.value && !force) {
      return user.value
    }

    const requestFetch = useRequestFetch()
    try {
      const res = await requestFetch<AuthSessionResponseDto>('/api/auth/me')
      user.value = res.user
    } catch {
      user.value = null
    } finally {
      initialized.value = true
    }

    return user.value
  }

  async function login(payload: LoginInput): Promise<UserProfileDto> {
    const profile = await $fetch<UserProfileDto>('/api/auth/login', {
      method: 'POST',
      body: payload,
    })
    user.value = profile
    initialized.value = true
    return profile
  }

  async function logout(): Promise<void> {
    await $fetch('/api/auth/logout', { method: 'POST' })
    user.value = null
    initialized.value = true
  }

  return {
    user,
    initialized,
    loggedIn,
    isSuperAdmin,
    isAuthor,
    fetchUser,
    login,
    logout,
  }
}
