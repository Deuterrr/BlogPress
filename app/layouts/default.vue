<script setup lang="ts">
import { baseLayout } from '~/utils/layout'
</script>

<template>
  <div :class="baseLayout">
    <AppNavbar />
    <main class="flex-1 flex flex-col">
      <slot />
    </main>
    <AppFooter />
    <AppCornerAccess />
  </div>
</template>
