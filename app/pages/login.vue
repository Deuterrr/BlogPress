<script setup lang="ts">
/** Login page issuing HTTP-only encrypted sessions via /api/auth/login. */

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
  <div class="flex-1 flex items-center justify-center px-6 py-16 border-l-4 lg:border-l-8 border-l-(--gold)">
    <div class="w-full max-w-4xl grid grid-cols-1 md:grid-cols-12 border border-(--light-grey)">
      <!-- Left editorial masthead welcome panel -->
      <div class="md:col-span-5 bg-(--dark-blue) text-(--white) border-t-4 border-t-(--gold) p-8 sm:p-10 flex flex-col justify-between gap-8">
        <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.2em] text-(--gold)">
          Blogpress Desk
        </span>
        <div class="flex flex-col gap-3">
          <h1 class="font-[Helvetica] text-3xl sm:text-4xl leading-[1.08] tracking-[-0.02em]">
            Welcome back to the archive.
          </h1>
          <p class="font-[Inter-Regular] text-sm leading-relaxed text-(--light-blue)">
            Sign in to draft new campus dispatches, upload cover photography, and manage your published stories.
          </p>
        </div>
        <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--gold)">
          Campus Editorial Platform
        </span>
      </div>

      <!-- Right clean hairline login form -->
      <div class="md:col-span-7 bg-(--white) p-8 sm:p-10 flex flex-col justify-center">
        <div class="flex flex-col gap-1.5 mb-8">
          <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--dark-blue-soft)">
            Account Access
          </span>
          <h2 class="font-[Helvetica] text-3xl tracking-[-0.02em] text-(--dark-blue)">
            Login
          </h2>
        </div>

        <form class="space-y-6" @submit.prevent="handleSubmit">
          <div class="flex flex-col gap-1.5">
            <label
              for="login-email"
              class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)"
            >
              Email
            </label>
            <input
              id="login-email"
              v-model="email"
              type="email"
              required
              placeholder="you@example.com"
              class="editorial-underline-input font-[Inter-Regular]"
            >
          </div>

          <div class="flex flex-col gap-1.5">
            <label
              for="login-password"
              class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)"
            >
              Password
            </label>
            <input
              id="login-password"
              v-model="password"
              type="password"
              required
              placeholder="Enter your password"
              class="editorial-underline-input font-[Inter-Regular]"
            >
          </div>

          <p v-if="errorMessage" class="text-sm text-red-700 font-[Inter-Regular]">
            {{ errorMessage }}
          </p>

          <button
            type="submit"
            :disabled="isLoading"
            class="editorial-btn w-full justify-center cursor-pointer disabled:opacity-50"
          >
            <span>{{ isLoading ? 'Signing in...' : 'Login' }}</span>
            <span class="editorial-btn-arrow" aria-hidden="true">→</span>
          </button>
        </form>

        <p class="text-(--dark-grey) text-sm mt-6 font-[Inter-Regular]">
          Don't have an account?
          <NuxtLink to="/register" class="editorial-link text-(--dark-blue-soft) font-[Inter-SemiBold] ml-1">
            Sign up
          </NuxtLink>
        </p>
      </div>
    </div>
  </div>
</template>
