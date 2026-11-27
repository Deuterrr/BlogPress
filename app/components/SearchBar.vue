<script setup lang="ts">
/**
 * Debounced blog search input with stale-request cancellation.
 * Emits matching blogs and loading/error state to the parent search page.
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

defineExpose({
  clearQuery,
})

onBeforeUnmount(() => {
  clearTimeout(debounceTimer)
  activeController?.abort()
})
</script>

<template>
  <form class="flex flex-col gap-4 w-full" @submit.prevent="handleSubmit">
    <div class="flex flex-col gap-1.5">
      <label
        for="archive-search-input"
        class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--dark-grey)"
      >
        Search Keywords
      </label>
      <input
        id="archive-search-input"
        v-model="query"
        type="search"
        maxlength="200"
        aria-label="Search blog posts"
        placeholder="Title, description, or article body..."
        class="editorial-underline-input font-[Inter-Regular] text-base placeholder:text-(--dark-grey)"
      >
    </div>

    <button
      type="submit"
      class="editorial-btn cursor-pointer justify-center w-full sm:w-fit"
    >
      <span>Search</span>
      <span class="editorial-btn-arrow" aria-hidden="true">→</span>
    </button>
  </form>
</template>
