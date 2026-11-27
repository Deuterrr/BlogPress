<script setup lang="ts">
const emit = defineEmits<{
  retry: []
}>()
</script>

<template>
  <div class="border border-(--rule) bg-(--paper-soft) px-8 py-12 flex flex-col items-center text-center gap-4">
    <p class="font-mono text-[11px] uppercase tracking-[0.18em] text-(--crimson)">
      Archive Temporarily Unavailable
    </p>
    <p class="font-serif text-2xl text-(--ink)">
      Could not reach the publication server.
    </p>
    <p class="font-sans text-sm text-(--ink-muted) max-w-md">
      Verify the database or server connection and try refreshing the bulletin board.
    </p>
    <button
      type="button"
      class="mt-1 px-5 py-2.5 border border-(--navy) text-(--navy) font-mono text-xs uppercase tracking-[0.14em] cursor-pointer hover:bg-(--navy) hover:text-(--paper) transition-colors"
      @click="emit('retry')"
    >
      Retry Connection
    </button>
  </div>
</template>
