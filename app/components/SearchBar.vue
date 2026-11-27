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

onBeforeUnmount(() => {
  clearTimeout(debounceTimer)
  activeController?.abort()
})
</script>

<template>
  <form class="flex flex-col sm:flex-row gap-3 w-full max-w-2xl" @submit.prevent="handleSubmit">
    <input
      v-model="query"
      type="search"
      maxlength="200"
      aria-label="Search blog posts"
      placeholder="Search blogs by title, description, or content..."
      class="flex-1 px-4 py-3 border-2 border-(--light-grey) bg-(--white) text-(--black) font-[Inter-Regular] focus:outline-none focus:border-(--dark-blue-soft)"
    >
    <button
      type="submit"
      class="px-6 py-3 bg-(--dark-blue) text-(--white) font-[Inter-SemiBold] cursor-pointer hover:bg-(--dark-blue-soft) transition-colors"
    >
      Search
    </button>
  </form>
</template>
