<script setup lang="ts">
/**
 * Debounced blog search input with stale-request cancellation.
 * Emits matching blogs, active query state, and loading/error status
 * to the parent search page.
 */
import type { BlogDto } from '~~/shared/types/blog'

const SEARCH_DEBOUNCE_MS = 250 // Typing pause before querying Nitro

const props = defineProps<{
  selectedTag?: string
}>()

const emit = defineEmits<{
  results: [blogs: BlogDto[]]
  loading: [isLoading: boolean]
  error: [message: string | null]
  queryChange: [query: string]
}>()

const query = ref('')
let debounceTimer: ReturnType<typeof setTimeout> | undefined
let activeController: AbortController | undefined

async function runSearch(term: string, tag?: string) {
  activeController?.abort()

  const trimmed = term.trim()
  if (!trimmed && !tag) {
    emit('loading', false)
    emit('error', null)
    emit('results', [])
    return
  }

  activeController = new AbortController()
  emit('loading', true)
  emit('error', null)

  try {
    const hits = await $fetch<BlogDto[]>('/api/search', {
      query: {
        query: trimmed,
        ...(tag ? { tag } : {}),
      },
      signal: activeController.signal,
    })
    emit('results', hits)
  } catch (err: unknown) {
    if ((err as { name?: string })?.name !== 'AbortError') {
      emit('error', 'Search request failed. Check your server or database connection.')
    }
  } finally {
    emit('loading', false)
  }
}

// Debounce keystrokes and cancel superseded requests so slower earlier
// responses can never overwrite fresher search results.
watch([query, () => props.selectedTag], ([nextQuery, nextTag]) => {
  emit('queryChange', nextQuery)
  clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => {
    void runSearch(nextQuery, nextTag)
  }, SEARCH_DEBOUNCE_MS)
})

const handleSubmit = () => {
  clearTimeout(debounceTimer)
  void runSearch(query.value, props.selectedTag)
}

const clearQuery = () => {
  query.value = ''
}

onBeforeUnmount(() => {
  clearTimeout(debounceTimer)
  activeController?.abort()
})
</script>

<template>
  <form class="w-full" @submit.prevent="handleSubmit">
    <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 border-b border-(--ink) pb-3 focus-within:border-(--navy) transition-colors">
      <div class="flex items-center gap-3 flex-1 min-w-0">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="text-(--ink-faint) shrink-0"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>

        <input
          v-model="query"
          type="search"
          maxlength="200"
          aria-label="Search dispatches"
          placeholder="Search notices, events, workshops, or keywords..."
          class="w-full bg-transparent py-2 font-serif text-xl sm:text-2xl text-(--ink) placeholder:text-(--ink-faint) placeholder:italic focus:outline-none"
        >

        <button
          v-if="query"
          type="button"
          class="font-mono text-[11px] uppercase tracking-[0.14em] text-(--ink-faint) hover:text-(--ink) cursor-pointer shrink-0"
          @click="clearQuery"
        >
          Clear
        </button>
      </div>

      <button
        type="submit"
        class="px-5 py-2.5 bg-(--navy) text-(--paper) font-mono text-xs uppercase tracking-[0.16em] cursor-pointer hover:bg-(--navy-soft) transition-colors shrink-0"
      >
        Search
      </button>
    </div>
  </form>
</template>
