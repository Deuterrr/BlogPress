<script setup lang="ts">
import type { NuxtError } from '#app'
import * as fontStyles from '~/utils/fontStyles'

const props = defineProps<{
  error: NuxtError
}>()

const handleReturnHome = () => clearError({ redirect: '/' })
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-center bg-(--paper) px-6 text-center gap-6">
    <p :class="fontStyles.bodyHeader">
      DISPATCH ERROR · {{ props.error.statusCode || 404 }}
    </p>
    <h1 :class="[fontStyles.displayTitle, 'max-w-xl']">
      {{ props.error.statusCode === 404 ? 'This notice could not be found.' : 'Something went wrong.' }}
    </h1>
    <p :class="[fontStyles.editorialDeck, 'max-w-md']">
      {{ props.error.statusMessage || 'The page you requested may have been moved or archived.' }}
    </p>
    <button
      type="button"
      class="mt-2 px-6 py-3 bg-(--navy) text-(--paper) font-sans text-sm font-medium tracking-wide cursor-pointer hover:bg-(--navy-soft) transition-colors"
      @click="handleReturnHome"
    >
      Return to Bulletin Board
    </button>
  </div>
</template>
