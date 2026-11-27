<script setup lang="ts">
/** Login page issuing HTTP-only encrypted sessions via /api/auth/login. */
import * as fontStyles from '~/utils/fontStyles'

const router = useRouter()
const { fetch: refreshSession } = useUserSession()

const email = ref('')
const password = ref('')
const isLoading = ref(false)
const errorMessage = ref<string | null>(null)

async function handleSubmit() {
  errorMessage.value = null
  isLoading.value = true
  try {
    await $fetch('/api/auth/login', {
      method: 'POST',
      body: { email: email.value, password: password.value },
    })
    await refreshSession()
    await router.push('/')
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string }
    errorMessage.value =
      fetchErr.data?.statusMessage || fetchErr.statusMessage || 'Invalid email or password.'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="flex-1 flex items-center justify-center px-6 py-16">
    <div class="w-full max-w-md p-8 bg-(--white) border-2 border-(--light-grey) border-t-8 border-t-(--gold) shadow-sm">
      <h1 :class="[fontStyles.bodyTitle, 'text-(--dark-blue) text-center mb-8']">
        Login
      </h1>

      <form class="space-y-6" @submit.prevent="handleSubmit">
        <div>
          <label for="login-email" class="block text-sm font-[Inter-SemiBold] text-(--dark-grey) mb-2">
            Email
          </label>
          <input
            id="login-email"
            v-model="email"
            type="email"
            required
            placeholder="Enter your email"
            class="w-full p-3 border-2 border-(--light-grey) text-(--black) focus:outline-none focus:border-(--dark-blue-soft)"
          >
        </div>

        <div>
          <label for="login-password" class="block text-sm font-[Inter-SemiBold] text-(--dark-grey) mb-2">
            Password
          </label>
          <input
            id="login-password"
            v-model="password"
            type="password"
            required
            placeholder="Enter your password"
            class="w-full p-3 border-2 border-(--light-grey) text-(--black) focus:outline-none focus:border-(--dark-blue-soft)"
          >
        </div>

        <p v-if="errorMessage" class="text-sm text-red-700 font-[Inter-Regular]">
          {{ errorMessage }}
        </p>

        <button
          type="submit"
          :disabled="isLoading"
          class="w-full p-3 bg-(--dark-blue) text-(--white) font-[Inter-SemiBold] cursor-pointer hover:bg-(--dark-blue-soft) transition-colors disabled:opacity-50"
        >
          {{ isLoading ? 'Signing in...' : 'Login' }}
        </button>
      </form>

      <p class="text-center text-(--dark-grey) text-sm mt-6 font-[Inter-Regular]">
        Don't have an account?
        <NuxtLink to="/register" class="text-(--dark-blue-soft) font-[Inter-SemiBold] hover:underline">
          Sign up
        </NuxtLink>
      </p>
    </div>
  </div>
</template>
