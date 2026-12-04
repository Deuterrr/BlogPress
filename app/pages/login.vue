<script setup lang="ts">
/**
 * Two-step sign-in screen styled in Warm Broadsheet typography and paper palette.
 * Email entry slides horizontally into Password entry, issuing httpOnly JWT cookies on /api/auth/login.
 */
import { z } from 'zod'

definePageMeta({
  layout: 'auth',
  middleware: 'guest',
})

const emailSchema = z.string().trim().email('Enter a valid email address')

const router = useRouter()
const { login } = useAuth()

const step = ref<'email' | 'password'>('email')
const slideDirection = ref<'next' | 'prev'>('next')

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const isLoading = ref(false)
const errorMessage = ref<string | null>(null)

const emailInputRef = ref<HTMLInputElement | null>(null)
const passwordInputRef = ref<HTMLInputElement | null>(null)

const normalizedEmail = computed(() => email.value.trim().toLowerCase())

async function goToPasswordStep() {
  errorMessage.value = null
  const parsed = emailSchema.safeParse(email.value)
  if (!parsed.success) {
    errorMessage.value = parsed.error.issues[0]?.message || 'Enter a valid email address'
    return
  }

  email.value = parsed.data.toLowerCase()
  slideDirection.value = 'next'
  step.value = 'password'
  await nextTick()
  passwordInputRef.value?.focus()
}

async function backToEmailStep() {
  errorMessage.value = null
  password.value = ''
  showPassword.value = false
  slideDirection.value = 'prev'
  step.value = 'email'
  await nextTick()
  emailInputRef.value?.focus()
}

async function handleSubmit() {
  if (!password.value) {
    errorMessage.value = 'Password is required.'
    return
  }

  errorMessage.value = null
  isLoading.value = true

  try {
    await login({ email: normalizedEmail.value, password: password.value })
    await router.push('/dashboard')
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string }
    errorMessage.value =
      fetchErr.data?.statusMessage || fetchErr.statusMessage || 'Invalid email or password.'
  } finally {
    isLoading.value = false
  }
}

onMounted(() => {
  emailInputRef.value?.focus()
})
</script>

<template>
  <Transition
    :name="slideDirection === 'next' ? 'auth-slide-next' : 'auth-slide-prev'"
    mode="out-in"
  >
    <!-- Step 1: Email entry -->
    <div v-if="step === 'email'" key="email" class="flex flex-col">
      <span class="font-mono text-[0.64rem] uppercase tracking-[0.16em] text-(--ink-faint)">
        Editorial Access
      </span>
      <h1 class="mt-1.5 font-serif text-[2rem] font-normal leading-[1.12] tracking-[-0.02em] text-(--ink)">
        Sign in
      </h1>
      <p class="mt-1.5 font-sans text-sm text-(--ink-muted)">
        Sign in with your approved account
      </p>

      <form class="mt-6 flex flex-col gap-3" @submit.prevent="goToPasswordStep">
        <div class="flex items-center border border-(--rule-strong) hover:border-(--navy)/60 focus-within:border-(--navy) rounded-lg h-12 px-3.5 bg-white transition-colors">
          <input
            id="login-email"
            ref="emailInputRef"
            v-model="email"
            type="email"
            autocomplete="email"
            aria-label="Email"
            required
            placeholder="Email"
            class="w-full bg-transparent font-sans text-sm text-(--ink) placeholder:text-(--ink-faint) focus:outline-none"
          >
          <button
            type="submit"
            aria-label="Continue to password"
            class="ml-2 inline-flex items-center justify-center w-8 h-8 rounded-md text-(--ink-muted) hover:text-(--navy) hover:bg-(--paper-soft) transition-colors cursor-pointer shrink-0"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </button>
        </div>

        <p
          v-if="errorMessage"
          role="alert"
          class="font-sans text-xs text-(--crimson)"
        >
          {{ errorMessage }}
        </p>
      </form>

      <div class="flex items-center gap-3 my-5">
        <span class="h-px flex-1 bg-(--rule)" />
        <span class="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-(--ink-faint)">or</span>
        <span class="h-px flex-1 bg-(--rule)" />
      </div>

      <NuxtLink
        to="/register"
        class="w-full h-11 rounded-lg border border-(--rule-strong) hover:border-(--navy) bg-(--paper-soft) text-(--ink) font-sans text-sm font-medium flex items-center justify-center no-underline transition-colors"
      >
        Apply as Author
      </NuxtLink>

      <p class="mt-5 text-center font-sans text-[0.74rem] text-(--ink-faint)">
        By continuing, you agree to our
        <NuxtLink to="/legal" class="underline underline-offset-2 text-(--ink-muted) hover:text-(--navy)">
          Terms of service
        </NuxtLink>
      </p>
    </div>

    <!-- Step 2: Password entry -->
    <div v-else key="password" class="flex flex-col">
      <span class="font-mono text-[0.64rem] uppercase tracking-[0.16em] text-(--ink-faint)">
        Step 2 of 2
      </span>
      <h1 class="mt-1.5 font-serif text-[2rem] font-normal leading-[1.12] tracking-[-0.02em] text-(--ink)">
        Enter password
      </h1>
      <div class="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-sans text-sm text-(--ink-muted)">
        <span class="truncate max-w-[260px]">{{ normalizedEmail }}</span>
        <button
          type="button"
          class="font-mono text-[0.68rem] uppercase tracking-[0.08em] text-(--navy) hover:text-(--ink) underline underline-offset-4 cursor-pointer shrink-0"
          @click="backToEmailStep"
        >
          Change
        </button>
      </div>

      <form class="mt-6 flex flex-col gap-3" @submit.prevent="handleSubmit">
        <div class="flex items-center border border-(--navy) rounded-lg h-12 px-3.5 bg-white">
          <input
            id="login-password"
            ref="passwordInputRef"
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="current-password"
            aria-label="Password"
            required
            placeholder="Password"
            class="w-full bg-transparent font-sans text-sm text-(--ink) placeholder:text-(--ink-faint) focus:outline-none"
          >
          <button
            type="button"
            :aria-label="showPassword ? 'Hide password' : 'Show password'"
            class="ml-1.5 px-2 h-7 font-mono text-[0.65rem] uppercase tracking-[0.08em] text-(--ink-muted) hover:text-(--navy) cursor-pointer shrink-0"
            @click="showPassword = !showPassword"
          >
            {{ showPassword ? 'Hide' : 'Show' }}
          </button>
          <button
            type="submit"
            :disabled="isLoading"
            aria-label="Sign in"
            class="ml-1 inline-flex items-center justify-center w-8 h-8 rounded-md text-(--navy) hover:bg-(--paper-soft) transition-colors cursor-pointer shrink-0 disabled:opacity-40"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.8"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M5 12h14" />
              <path d="m12 5 7 7-7 7" />
            </svg>
          </button>
        </div>

        <p
          v-if="errorMessage"
          role="alert"
          class="font-sans text-xs leading-relaxed text-(--crimson)"
        >
          {{ errorMessage }}
        </p>

        <button
          type="submit"
          :disabled="isLoading"
          class="mt-2 w-full h-11 rounded-lg bg-(--navy) text-(--paper) font-sans text-sm font-medium cursor-pointer hover:bg-(--ink) transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {{ isLoading ? 'Signing in...' : 'Sign in' }}
        </button>
      </form>
    </div>
  </Transition>
</template>
