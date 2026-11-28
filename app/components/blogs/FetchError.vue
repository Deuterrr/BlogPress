<script setup lang="ts">
const emit = defineEmits<{
  retry: []
}>()
</script>

<template>
  <div class="py-14 px-6 border border-(--rule) bg-(--surface-subtle) flex flex-col sm:flex-row sm:items-center justify-between gap-6">
    <div class="flex flex-col gap-1.5">
      <span class="inline-flex items-center gap-2 font-editorial-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--ink)">
        <span class="w-1.5 h-1.5 rounded-full bg-(--accent-notice)" aria-hidden="true" />
        Connection Interrupted
      </span>
      <p class="font-editorial-serif text-[1.6rem] leading-snug text-(--ink)">
        Unable to reach the campus dispatch archive right now.
      </p>
      <p class="font-editorial-sans text-[0.9rem] text-(--ink-muted)">
        Verify the database or server connection, then try refreshing the board.
      </p>
    </div>

    <button
      type="button"
      class="w-fit shrink-0 px-5 py-2.5 border border-(--rule-strong) bg-(--ink) text-(--surface) font-editorial-mono text-[0.72rem] uppercase tracking-[0.12em] cursor-pointer hover:bg-transparent hover:text-(--ink) transition-colors"
      @click="emit('retry')"
    >
      Retry
    </button>
  </div>
</template>
