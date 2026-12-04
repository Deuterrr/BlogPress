<script setup lang="ts">
import * as fontStyles from '~/utils/fontStyles'
</script>

<template>
  <div class="w-full max-w-4xl mx-auto px-6 py-12 flex flex-col gap-4">
    <h1 :class="[fontStyles.sectionTitle, 'text-left']">
      CONTRIBUTORS
    </h1>
    <p :class="[fontStyles.bodyText, 'text-(--dark-grey)']">
      Community directory for BlogPress writers and editors.
    </p>
  </div>
</template>
