<script setup lang="ts">
/**
 * Minimalist Swiss bottom-ruled debounced search input with stale-request
 * cancellation. Emits ranked hits and loading/error state to the search page.
 */
import type { BlogDto } from '~~/shared/types/blog'

const SEARCH_DEBOUNCE_MS = 250 // Typing pause before querying Nitro

const props = defineProps<{
  selectedTag?: string
  initialQuery?: string
}>()

const emit = defineEmits<{
  results: [blogs: BlogDto[]]
  loading: [isLoading: boolean]
  error: [message: string | null]
  queryChange: [query: string]
}>()

const query = ref(props.initialQuery ?? '')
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

onMounted(() => {
  if (query.value.trim() || props.selectedTag) {
    void runSearch(query.value, props.selectedTag)
  }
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
  <form
    class="w-full flex items-end gap-4 border-b border-(--rule-strong) pb-3 transition-colors"
    @submit.prevent="handleSubmit"
  >
    <div class="flex-1 flex flex-col gap-1.5 min-w-0">
      <label
        for="editorial-search-input"
        class="font-editorial-mono text-[0.68rem] uppercase tracking-[0.14em] text-(--ink-subtle)"
      >
        Query Archive
      </label>
      <input
        id="editorial-search-input"
        v-model="query"
        type="search"
        maxlength="200"
        autocomplete="off"
        placeholder="Search notices, workshops, events, or keywords..."
        class="w-full bg-transparent font-editorial-serif text-[1.85rem] sm:text-[2.35rem] leading-[1.15] text-(--ink) placeholder:text-(--ink-subtle)/60 focus:outline-none"
      >
    </div>

    <div class="flex items-center gap-3 pb-1 shrink-0">
      <button
        v-if="query"
        type="button"
        class="font-editorial-mono text-[0.7rem] uppercase tracking-[0.12em] text-(--ink-subtle) hover:text-(--ink) cursor-pointer transition-colors"
        @click="clearQuery"
      >
        Clear
      </button>
      <button
        type="submit"
        class="px-5 py-2.5 bg-(--ink) text-(--surface) border border-(--ink) font-editorial-mono text-[0.72rem] uppercase tracking-[0.12em] cursor-pointer hover:bg-transparent hover:text-(--ink) transition-colors"
      >
        Search
      </button>
    </div>
  </form>
</template>
