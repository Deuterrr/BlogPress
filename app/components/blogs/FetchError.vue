<script setup lang="ts">
const emit = defineEmits<{
  retry: []
}>()
</script>

<template>
  <div class="py-14 px-6 border border-(--rule) bg-(--paper-soft) flex flex-col sm:flex-row sm:items-center justify-between gap-6">
    <div class="flex flex-col gap-1.5">
      <span class="inline-flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--crimson)">
        <span class="w-1.5 h-1.5 rounded-full bg-(--crimson)" aria-hidden="true" />
        Connection Interrupted
      </span>
      <p class="font-serif text-[1.6rem] leading-snug text-(--ink)">
        Unable to reach the campus dispatch archive right now.
      </p>
      <p class="font-sans text-[0.9rem] text-(--ink-muted)">
        Verify the database or server connection, then try refreshing the board.
      </p>
    </div>

    <button
      type="button"
      class="w-fit shrink-0 px-5 py-2.5 border border-(--navy) bg-(--navy) text-(--paper) font-mono text-[0.72rem] uppercase tracking-[0.12em] cursor-pointer hover:bg-(--navy-soft) hover:border-(--navy-soft) transition-colors"
      @click="emit('retry')"
    >
      Retry
    </button>
  </div>
</template>
