<script setup lang="ts">
/** Registration page creating a new Neon user account via /api/auth/register. */
import * as fontStyles from '~/utils/fontStyles'

const router = useRouter()
const { fetch: refreshSession } = useUserSession()

const displayName = ref('')
const email = ref('')
const password = ref('')
const isLoading = ref(false)
const errorMessage = ref<string | null>(null)

async function handleSubmit() {
  errorMessage.value = null
  isLoading.value = true
  try {
    await $fetch('/api/auth/register', {
      method: 'POST',
      body: {
        displayName: displayName.value || undefined,
        email: email.value,
        password: password.value,
      },
    })
    await refreshSession()
    await router.push('/')
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string }
    errorMessage.value =
      fetchErr.data?.statusMessage || fetchErr.statusMessage || 'Registration failed.'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="flex-1 flex items-center justify-center px-6 py-16">
    <div class="w-full max-w-md p-8 bg-(--white) border-2 border-(--light-grey) border-t-8 border-t-(--gold) shadow-sm">
      <h1 :class="[fontStyles.bodyTitle, 'text-(--dark-blue) text-center mb-8']">
        Register
      </h1>

      <form class="space-y-5" @submit.prevent="handleSubmit">
        <div>
          <label for="reg-name" class="block text-sm font-[Inter-SemiBold] text-(--dark-grey) mb-2">
            Display Name (Optional)
          </label>
          <input
            id="reg-name"
            v-model="displayName"
            type="text"
            maxlength="80"
            placeholder="Your name"
            class="w-full p-3 border-2 border-(--light-grey) text-(--black) focus:outline-none focus:border-(--dark-blue-soft)"
          >
        </div>

        <div>
          <label for="reg-email" class="block text-sm font-[Inter-SemiBold] text-(--dark-grey) mb-2">
            Email
          </label>
          <input
            id="reg-email"
            v-model="email"
            type="email"
            required
            placeholder="you@example.com"
            class="w-full p-3 border-2 border-(--light-grey) text-(--black) focus:outline-none focus:border-(--dark-blue-soft)"
          >
        </div>

        <div>
          <label for="reg-password" class="block text-sm font-[Inter-SemiBold] text-(--dark-grey) mb-2">
            Password (8+ characters)
          </label>
          <input
            id="reg-password"
            v-model="password"
            type="password"
            required
            minlength="8"
            placeholder="Choose a strong password"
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
          {{ isLoading ? 'Creating account...' : 'Register' }}
        </button>
      </form>

      <p class="text-center text-(--dark-grey) text-sm mt-6 font-[Inter-Regular]">
        Already have an account?
        <NuxtLink to="/login" class="text-(--dark-blue-soft) font-[Inter-SemiBold] hover:underline">
          Login
        </NuxtLink>
      </p>
    </div>
  </div>
</template>
