<script setup lang="ts">
/**
 * Multi-step author application flow styled in Warm Broadsheet typography and paper palette:
 * Email (strict President University domain filter) -> Author details -> Password -> Done.
 */
import { z } from 'zod'
import type { AuthorCategory, RegisterApplicationResponseDto } from '~~/shared/types/blog'
import { isAllowedPresidentEmail } from '~~/shared/validation/auth'

definePageMeta({
  layout: 'auth',
  middleware: 'guest',
})

const CATEGORY_OPTIONS: ReadonlyArray<{ value: AuthorCategory; label: string }> = [
  { value: 'mahasiswa', label: 'Mahasiswa' },
  { value: 'organisasi', label: 'Organisasi' },
  { value: 'dosen', label: 'Dosen' },
]

const emailFormatSchema = z.string().trim().email('Enter a valid email address')

const step = ref<'email' | 'details' | 'password' | 'done'>('email')
const slideDirection = ref<'next' | 'prev'>('next')

const email = ref('')
const displayName = ref('')
const authorCategory = ref<AuthorCategory>('mahasiswa')
const organizationName = ref('')
const applicationReason = ref('')
const password = ref('')
const showPassword = ref(false)

const isLoading = ref(false)
const errorMessage = ref<string | null>(null)
const submittedData = ref<{
  email: string
  organizationName: string
  message: string
} | null>(null)

const emailInputRef = ref<HTMLInputElement | null>(null)
const nameInputRef = ref<HTMLInputElement | null>(null)
const passwordInputRef = ref<HTMLInputElement | null>(null)

const normalizedEmail = computed(() => email.value.trim().toLowerCase())
const reasonLength = computed(() => applicationReason.value.trim().length)

// Show immediate feedback once the user types past "@" so non-President University
// emails see right away that they are filtered out from author registration.
const liveDomainError = computed(() => {
  const val = normalizedEmail.value
  const atIndex = val.indexOf('@')
  if (atIndex < 0 || atIndex === val.length - 1) return null
  if (isAllowedPresidentEmail(val)) return null
  return 'Only @student.president.ac.id or @president.ac.id emails can apply as an author.'
})

async function goToDetailsStep() {
  errorMessage.value = null
  const parsed = emailFormatSchema.safeParse(email.value)
  if (!parsed.success) {
    errorMessage.value = parsed.error.issues[0]?.message || 'Enter a valid email address'
    return
  }

  if (!isAllowedPresidentEmail(parsed.data)) {
    errorMessage.value =
      'Only @student.president.ac.id or @president.ac.id emails can apply as an author.'
    return
  }

  email.value = parsed.data.toLowerCase()
  slideDirection.value = 'next'
  step.value = 'details'
  await nextTick()
  nameInputRef.value?.focus()
}

async function backToEmailStep() {
  errorMessage.value = null
  slideDirection.value = 'prev'
  step.value = 'email'
  await nextTick()
  emailInputRef.value?.focus()
}

async function goToPasswordStep() {
  errorMessage.value = null
  if (displayName.value.trim().length < 2) {
    errorMessage.value = 'Full name must be at least 2 characters.'
    return
  }
  if (organizationName.value.trim().length < 2) {
    errorMessage.value = 'Organization or department name is required.'
    return
  }
  if (applicationReason.value.trim().length < 10) {
    errorMessage.value = 'Please explain why you want to post (at least 10 characters).'
    return
  }

  slideDirection.value = 'next'
  step.value = 'password'
  await nextTick()
  passwordInputRef.value?.focus()
}

async function backToDetailsStep() {
  errorMessage.value = null
  slideDirection.value = 'prev'
  step.value = 'details'
  await nextTick()
  nameInputRef.value?.focus()
}

async function handleSubmit() {
  if (password.value.length < 8) {
    errorMessage.value = 'Password must be at least 8 characters.'
    return
  }

  errorMessage.value = null
  isLoading.value = true

  try {
    const res = await $fetch<RegisterApplicationResponseDto>('/api/auth/register', {
      method: 'POST',
      body: {
        displayName: displayName.value,
        email: normalizedEmail.value,
        password: password.value,
        authorCategory: authorCategory.value,
        organizationName: organizationName.value,
        applicationReason: applicationReason.value,
      },
    })
    submittedData.value = {
      email: res.user.email,
      organizationName: res.user.organizationName ?? organizationName.value.trim(),
      message: res.message,
    }
    slideDirection.value = 'next'
    step.value = 'done'
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string }
    errorMessage.value =
      fetchErr.data?.statusMessage || fetchErr.statusMessage || 'Registration failed.'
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
    <!-- Step 1: President University Email Check -->
    <div v-if="step === 'email'" key="email" class="flex flex-col">
      <span class="font-mono text-[0.64rem] uppercase tracking-[0.16em] text-(--ink-faint)">
        Author Application · Step 1 of 3
      </span>
      <h1 class="mt-1.5 font-serif text-[2rem] font-normal leading-[1.12] tracking-[-0.02em] text-(--ink)">
        Apply as Author
      </h1>
      <p class="mt-1.5 font-sans text-sm text-(--ink-muted)">
        Restricted to @student.president.ac.id &amp; @president.ac.id
      </p>

      <form class="mt-6 flex flex-col gap-3" @submit.prevent="goToDetailsStep">
        <div
          class="flex items-center border rounded-lg h-12 px-3.5 bg-white transition-colors"
          :class="
            liveDomainError
              ? 'border-(--crimson)'
              : 'border-(--rule-strong) hover:border-(--navy)/60 focus-within:border-(--navy)'
          "
        >
          <input
            id="reg-email"
            ref="emailInputRef"
            v-model="email"
            type="email"
            autocomplete="email"
            aria-label="President University Email"
            required
            placeholder="name@student.president.ac.id"
            class="w-full bg-transparent font-sans text-sm text-(--ink) placeholder:text-(--ink-faint) focus:outline-none"
          >
          <button
            type="submit"
            :disabled="Boolean(liveDomainError)"
            aria-label="Continue to details"
            class="ml-2 inline-flex items-center justify-center w-8 h-8 rounded-md text-(--ink-muted) hover:text-(--navy) hover:bg-(--paper-soft) transition-colors cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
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
          v-if="liveDomainError || errorMessage"
          role="alert"
          class="font-sans text-xs leading-relaxed text-(--crimson)"
        >
          {{ errorMessage || liveDomainError }}
        </p>
      </form>

      <div class="flex items-center gap-3 my-5">
        <span class="h-px flex-1 bg-(--rule)" />
        <span class="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-(--ink-faint)">or</span>
        <span class="h-px flex-1 bg-(--rule)" />
      </div>

      <NuxtLink
        to="/login"
        class="w-full h-11 rounded-lg border border-(--rule-strong) hover:border-(--navy) bg-(--paper-soft) text-(--ink) font-sans text-sm font-medium flex items-center justify-center no-underline transition-colors"
      >
        Sign in instead
      </NuxtLink>

      <p class="mt-5 text-center font-sans text-[0.74rem] text-(--ink-faint)">
        By continuing, you agree to our
        <NuxtLink to="/legal" class="underline underline-offset-2 text-(--ink-muted) hover:text-(--navy)">
          Terms of service
        </NuxtLink>
      </p>
    </div>

    <!-- Step 2: Author Profile, Organization & Reason -->
    <div v-else-if="step === 'details'" key="details" class="flex flex-col">
      <span class="font-mono text-[0.64rem] uppercase tracking-[0.16em] text-(--ink-faint)">
        Step 2 of 3
      </span>
      <h1 class="mt-1.5 font-serif text-[2rem] font-normal leading-[1.12] tracking-[-0.02em] text-(--ink)">
        Author details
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

      <form class="mt-6 flex flex-col gap-3.5" @submit.prevent="goToPasswordStep">
        <input
          id="reg-name"
          ref="nameInputRef"
          v-model="displayName"
          type="text"
          autocomplete="name"
          aria-label="Full name"
          required
          minlength="2"
          maxlength="80"
          placeholder="Full name"
          class="w-full h-11 px-3.5 rounded-lg border border-(--rule-strong) hover:border-(--navy)/60 focus:border-(--navy) bg-white font-sans text-sm text-(--ink) placeholder:text-(--ink-faint) focus:outline-none transition-colors"
        >

        <div class="grid grid-cols-3 gap-2">
          <button
            v-for="opt in CATEGORY_OPTIONS"
            :key="opt.value"
            type="button"
            :aria-pressed="authorCategory === opt.value"
            class="h-10 rounded-lg border font-mono text-[0.68rem] uppercase tracking-[0.08em] cursor-pointer transition-colors"
            :class="
              authorCategory === opt.value
                ? 'bg-(--navy) text-(--paper) border-(--navy)'
                : 'bg-(--paper-soft) text-(--ink-muted) border-(--rule-strong) hover:border-(--navy) hover:text-(--ink)'
            "
            @click="authorCategory = opt.value"
          >
            {{ opt.label }}
          </button>
        </div>

        <input
          id="reg-org"
          v-model="organizationName"
          type="text"
          aria-label="Organization or Study Program"
          required
          minlength="2"
          maxlength="120"
          placeholder="Organization / Study program"
          class="w-full h-11 px-3.5 rounded-lg border border-(--rule-strong) hover:border-(--navy)/60 focus:border-(--navy) bg-white font-sans text-sm text-(--ink) placeholder:text-(--ink-faint) focus:outline-none transition-colors"
        >

        <div class="flex flex-col gap-1">
          <textarea
            id="reg-reason"
            v-model="applicationReason"
            aria-label="Reason for posting"
            required
            rows="3"
            minlength="10"
            maxlength="1000"
            placeholder="Reason you want to post (min. 10 characters)"
            class="w-full px-3.5 py-2.5 rounded-lg border border-(--rule-strong) hover:border-(--navy)/60 focus:border-(--navy) bg-white font-sans text-sm text-(--ink) placeholder:text-(--ink-faint) focus:outline-none transition-colors"
          />
          <span class="self-end font-mono tabular-nums text-[0.65rem] text-(--ink-faint)">
            {{ reasonLength }} / 1000
          </span>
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
          class="mt-1 w-full h-11 rounded-lg bg-(--navy) text-(--paper) font-sans text-sm font-medium cursor-pointer hover:bg-(--ink) transition-colors"
        >
          Continue
        </button>
      </form>
    </div>

    <!-- Step 3: Password Setup -->
    <div v-else-if="step === 'password'" key="password" class="flex flex-col">
      <span class="font-mono text-[0.64rem] uppercase tracking-[0.16em] text-(--ink-faint)">
        Step 3 of 3
      </span>
      <h1 class="mt-1.5 font-serif text-[2rem] font-normal leading-[1.12] tracking-[-0.02em] text-(--ink)">
        Create password
      </h1>
      <div class="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-sans text-sm text-(--ink-muted)">
        <span class="truncate max-w-[260px]">{{ displayName.trim() }} · {{ organizationName.trim() }}</span>
        <button
          type="button"
          class="font-mono text-[0.68rem] uppercase tracking-[0.08em] text-(--navy) hover:text-(--ink) underline underline-offset-4 cursor-pointer shrink-0"
          @click="backToDetailsStep"
        >
          Back
        </button>
      </div>

      <form class="mt-6 flex flex-col gap-3" @submit.prevent="handleSubmit">
        <div class="flex items-center border border-(--navy) rounded-lg h-12 px-3.5 bg-white">
          <input
            id="reg-password"
            ref="passwordInputRef"
            v-model="password"
            :type="showPassword ? 'text' : 'password'"
            autocomplete="new-password"
            aria-label="Password"
            required
            minlength="8"
            maxlength="128"
            placeholder="Password (min. 8 characters)"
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
            aria-label="Submit application"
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
          {{ isLoading ? 'Submitting...' : 'Submit application' }}
        </button>
      </form>
    </div>

    <!-- Step 4: Pending Super Admin Approval -->
    <div v-else key="done" class="flex flex-col">
      <div class="inline-flex items-center justify-center w-9 h-9 rounded-full bg-(--navy) text-(--paper) text-sm font-medium mb-4">
        ✓
      </div>
      <span class="font-mono text-[0.64rem] uppercase tracking-[0.16em] text-(--ink-faint)">
        Pending Review
      </span>
      <h1 class="mt-1 font-serif text-[2rem] font-normal leading-[1.12] tracking-[-0.02em] text-(--ink)">
        Application submitted
      </h1>
      <p class="mt-2 font-sans text-sm leading-relaxed text-(--ink-muted)">
        {{ submittedData?.message }}
      </p>

      <div class="mt-5 p-4 rounded-lg bg-(--paper-soft) border border-(--rule) flex flex-col gap-1.5 font-sans text-xs text-(--ink-muted)">
        <div>
          Email: <span class="font-mono text-(--ink)">{{ submittedData?.email }}</span>
        </div>
        <div>
          Organization: <span class="font-medium text-(--ink)">{{ submittedData?.organizationName }}</span>
        </div>
      </div>

      <NuxtLink
        to="/login"
        class="mt-6 w-full h-11 rounded-lg bg-(--navy) text-(--paper) font-sans text-sm font-medium flex items-center justify-center no-underline hover:bg-(--ink) transition-colors"
      >
        Back to sign in
      </NuxtLink>
    </div>
  </Transition>
</template>
