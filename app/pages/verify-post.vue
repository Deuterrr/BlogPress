<script setup lang="ts">
/**
 * Email verification landing screen for guest viewer submissions.
 * Consumes the query token client-side so link prefetchers cannot burn single-use tokens.
 */
import type { ViewerVerifyResponseDto } from '~~/shared/types/blog'

definePageMeta({
  layout: 'auth',
})

const route = useRoute()

const status = ref<'verifying' | 'success' | 'missing' | 'error'>('verifying')
const result = ref<ViewerVerifyResponseDto | null>(null)
const errorMessage = ref<string | null>(null)

const token = computed(() =>
  typeof route.query.token === 'string' ? route.query.token.trim() : '',
)

onMounted(async () => {
  if (!token.value) {
    status.value = 'missing'
    return
  }

  try {
    result.value = await $fetch<ViewerVerifyResponseDto>('/api/viewer/verify', {
      method: 'POST',
      body: { token: token.value },
    })
    status.value = 'success'
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string }
    errorMessage.value =
      fetchErr.data?.statusMessage || fetchErr.statusMessage || 'Verification link is invalid or expired.'
    status.value = 'error'
  }
})
</script>

<template>
  <div class="flex flex-col">
    <div v-if="status === 'verifying'" class="flex flex-col gap-1.5">
      <span class="font-mono text-[0.64rem] uppercase tracking-[0.16em] text-(--ink-faint)">
        Submission Check
      </span>
      <h1 class="font-serif text-[2rem] font-normal leading-[1.12] tracking-[-0.02em] text-(--ink)">
        Verifying your submission...
      </h1>
      <p class="mt-1 font-sans text-sm text-(--ink-muted)">
        Please wait a moment while we confirm your email link.
      </p>
    </div>

    <div v-else-if="status === 'success' && result" class="flex flex-col">
      <div class="inline-flex items-center justify-center w-9 h-9 rounded-full bg-(--navy) text-(--paper) text-sm font-medium mb-4">
        ✓
      </div>
      <span class="font-mono text-[0.64rem] uppercase tracking-[0.16em] text-(--ink-faint)">
        Verification Complete
      </span>
      <h1 class="mt-1 font-serif text-[2rem] font-normal leading-[1.12] tracking-[-0.02em] text-(--ink)">
        {{ result.alreadyVerified ? 'Already verified' : 'Email verified' }}
      </h1>
      <p class="mt-2 font-sans text-sm leading-relaxed text-(--ink-muted)">
        {{ result.message }}
      </p>

      <div class="mt-5 p-4 rounded-lg bg-(--paper-soft) border border-(--rule) font-sans text-xs text-(--ink-muted)">
        Post: <span class="font-medium text-(--ink)">{{ result.postTitle }}</span>
      </div>

      <NuxtLink
        to="/blogs"
        class="mt-6 w-full h-11 rounded-lg bg-(--navy) text-(--paper) font-sans text-sm font-medium flex items-center justify-center no-underline hover:bg-(--ink) transition-colors"
      >
        Browse Archive
      </NuxtLink>
    </div>

    <div v-else-if="status === 'missing'" class="flex flex-col">
      <span class="font-mono text-[0.64rem] uppercase tracking-[0.16em] text-(--ink-faint)">
        Verification Link
      </span>
      <h1 class="mt-1.5 font-serif text-[2rem] font-normal leading-[1.12] tracking-[-0.02em] text-(--ink)">
        Missing verification token
      </h1>
      <p class="mt-2 font-sans text-sm leading-relaxed text-(--ink-muted)">
        Open the full verification link sent to your email address.
      </p>
      <NuxtLink
        to="/submit"
        class="mt-6 w-full h-11 rounded-lg bg-(--navy) text-(--paper) font-sans text-sm font-medium flex items-center justify-center no-underline hover:bg-(--ink) transition-colors"
      >
        Submit a Post
      </NuxtLink>
    </div>

    <div v-else class="flex flex-col">
      <span class="font-mono text-[0.64rem] uppercase tracking-[0.16em] text-(--crimson)">
        Verification Error
      </span>
      <h1 class="mt-1.5 font-serif text-[2rem] font-normal leading-[1.12] tracking-[-0.02em] text-(--crimson)">
        Verification failed
      </h1>
      <p class="mt-2 font-sans text-sm leading-relaxed text-(--ink-muted)">
        {{ errorMessage }}
      </p>
      <NuxtLink
        to="/submit"
        class="mt-6 w-full h-11 rounded-lg bg-(--navy) text-(--paper) font-sans text-sm font-medium flex items-center justify-center no-underline hover:bg-(--ink) transition-colors"
      >
        Submit a New Post
      </NuxtLink>
    </div>
  </div>
</template>
