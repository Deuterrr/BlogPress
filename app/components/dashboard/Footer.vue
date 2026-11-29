<script setup lang="ts">
/**
 * Compact operational footer dedicated strictly to the BlogPress dashboard layout.
 */
const { isSuperAdmin } = useAuth()
</script>

<template>
  <footer class="border-t border-(--rule) bg-(--paper-elevated)/75 px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-(--ink-faint)">
    <div class="flex flex-wrap items-center gap-x-3 gap-y-1 font-sans">
      <span class="font-medium text-(--ink-muted)">Blogpress Editorial Studio</span>
      <span aria-hidden="true">·</span>
      <span>President University Campus Publication</span>
    </div>

    <div class="flex items-center gap-4 font-mono text-[0.68rem] uppercase tracking-[0.1em]">
      <span>Role: {{ isSuperAdmin ? 'Super Admin' : 'Author' }}</span>
      <NuxtLink
        to="/blogs"
        class="text-(--navy) hover:text-(--ink) no-underline transition-colors"
      >
        Public Archive ↗
      </NuxtLink>
    </div>
  </footer>
</template>
