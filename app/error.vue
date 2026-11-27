<script setup lang="ts">
import type { NuxtError } from '#app'
import * as fontStyles from '~/utils/fontStyles'

const props = defineProps<{
  error: NuxtError
}>()

const handleReturnHome = () => clearError({ redirect: '/' })
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-center bg-(--white) border-l-4 lg:border-l-8 border-l-(--gold) px-6 text-center gap-6">
    <p class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.2em] text-red-700">
      Error {{ props.error.statusCode || 404 }}
    </p>
    <h1 class="font-[Helvetica] text-4xl sm:text-5xl leading-[1.05] tracking-[-0.03em] text-(--dark-blue)">
      {{ props.error.statusCode === 404 ? 'Page Not Found' : 'Something Went Wrong' }}
    </h1>
    <p :class="[fontStyles.bodyText, 'text-(--dark-grey) max-w-md leading-relaxed']">
      {{ props.error.statusMessage || 'The page you are looking for could not be found.' }}
    </p>
    <button
      type="button"
      class="editorial-btn cursor-pointer"
      @click="handleReturnHome"
    >
      <span>Go Back Home</span>
      <span class="editorial-btn-arrow" aria-hidden="true">→</span>
    </button>
  </div>
</template>
