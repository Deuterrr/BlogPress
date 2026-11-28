<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{
  error: NuxtError
}>()

const handleReturnHome = () => clearError({ redirect: '/' })
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-center bg-(--surface) text-(--ink) px-6 text-center gap-6">
    <span class="font-editorial-mono text-[0.72rem] uppercase tracking-[0.16em] text-(--ink-subtle)">
      Board Error · {{ props.error.statusCode || 404 }}
    </span>
    <h1 class="font-editorial-serif text-[3.25rem] sm:text-[4.5rem] leading-none text-(--ink)">
      {{ props.error.statusCode === 404 ? 'Page Not Found' : 'Something Went Wrong' }}
    </h1>
    <p class="font-editorial-sans text-[0.96rem] leading-[1.65] text-(--ink-muted) max-w-md">
      {{ props.error.statusMessage || 'The dispatch or page you are looking for could not be located on the board.' }}
    </p>
    <button
      type="button"
      class="mt-2 px-6 py-3 bg-(--ink) text-(--surface) border border-(--ink) font-editorial-mono text-[0.72rem] uppercase tracking-[0.14em] cursor-pointer hover:bg-transparent hover:text-(--ink) transition-colors"
      @click="handleReturnHome"
    >
      Return to Board
    </button>
  </div>
</template>
