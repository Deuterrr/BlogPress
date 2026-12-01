<script setup lang="ts">
/**
 * Compact operational footer dedicated strictly to the BlogPress dashboard layout.
 */
</script>

<template>
  <footer class="shrink-0 border-t border-(--rule) bg-(--paper-soft)/80 px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-(--ink-faint)">
    <div class="flex flex-wrap items-center gap-x-3 gap-y-1 font-sans">
      <span class="font-medium text-(--ink-muted)">Blogpress Editorial Studio</span>
      <span aria-hidden="true">·</span>
      <span>President University Campus Publication</span>
    </div>

    <NuxtLink
      to="/blogs"
      class="font-mono text-[0.68rem] uppercase tracking-[0.1em] text-(--navy) hover:text-(--ink) no-underline transition-colors"
    >
      Public Archive ↗
    </NuxtLink>
  </footer>
</template>
