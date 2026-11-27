<script setup lang="ts">
import type { NuxtError } from '#app'
import * as fontStyles from '~/utils/fontStyles'

const props = defineProps<{
  error: NuxtError
}>()

const handleReturnHome = () => clearError({ redirect: '/' })
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-center bg-(--white) px-6 text-center gap-6">
    <p :class="[fontStyles.bodyHeader]">
      ERROR {{ props.error.statusCode || 404 }}
    </p>
    <h1 :class="[fontStyles.pageTitle, 'text-(--dark-blue-soft)']">
      {{ props.error.statusCode === 404 ? '404 - Page Not Found' : 'Something Went Wrong' }}
    </h1>
    <p :class="[fontStyles.bodyText, 'text-(--dark-grey) max-w-md']">
      {{ props.error.statusMessage || 'The page you are looking for could not be found.' }}
    </p>
    <button
      type="button"
      class="px-6 py-3 bg-(--dark-blue) text-(--white) font-[Inter-SemiBold] cursor-pointer hover:bg-(--dark-blue-soft) transition-colors"
      @click="handleReturnHome"
    >
      Go Back Home
    </button>
  </div>
</template>
