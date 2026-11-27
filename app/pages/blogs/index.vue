<script setup lang="ts">
/**
 * Full editorial archive page replacing legacy duplicate horizontal carousels
 * with a unified, tag-filterable Warm Broadsheet grid.
 */
import * as fontStyles from '~/utils/fontStyles'
import { pageContainer } from '~/utils/layout'

const { blogs, fetchStatus, refresh } = useBlogs('all-blogs')

const selectedTag = ref<string>('All')

const availableTags = computed(() => {
  const set = new Set<string>()
  for (const blog of blogs.value) {
    for (const tag of blog.tags) {
      set.add(tag)
    }
  }
  const sorted = Array.from(set).sort((a, b) => {
    if (a.toLowerCase() === 'announcement') return -1
    if (b.toLowerCase() === 'announcement') return 1
    return a.localeCompare(b)
  })
  return ['All', ...sorted]
})

const filteredBlogs = computed(() => {
  if (selectedTag.value === 'All') return blogs.value
  return blogs.value.filter((blog) =>
    blog.tags.some((t) => t.toLowerCase() === selectedTag.value.toLowerCase()),
  )
})
</script>

<template>
  <div :class="[pageContainer, 'pt-10 pb-8 flex flex-col gap-10']">
    <!-- Archive header -->
    <header class="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-(--ink)">
      <div class="flex flex-col gap-3 max-w-2xl">
        <p :class="fontStyles.kicker">
          Publication Index
        </p>
        <h1 :class="fontStyles.displayHero">
          The <span class="italic text-(--navy)">Archive</span>
        </h1>
        <p :class="fontStyles.editorialDeck">
          Every official notice, event recap, technical workshop, and campus dispatch—preserved
          in one readable wall magazine.
        </p>
      </div>

      <p class="font-mono text-xs uppercase tracking-[0.14em] text-(--ink-faint) shrink-0">
        {{ filteredBlogs.length }} {{ filteredBlogs.length === 1 ? 'Dispatch' : 'Dispatches' }}
      </p>
    </header>

    <BlogsDataStateRenderer :fetch-status="fetchStatus" @retry="refresh">
      <!-- Filter bar -->
      <div
        role="tablist"
        aria-label="Filter archive by category"
        class="flex flex-wrap items-center gap-2"
      >
        <button
          v-for="tag in availableTags"
          :key="tag"
          type="button"
          role="tab"
          :aria-selected="selectedTag === tag"
          class="px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] border cursor-pointer transition-colors"
          :class="
            selectedTag === tag
              ? 'bg-(--navy) text-(--paper) border-(--navy)'
              : 'bg-transparent text-(--ink-muted) border-(--rule-strong) hover:border-(--navy) hover:text-(--ink)'
          "
          @click="selectedTag = tag"
        >
          {{ tag }}
        </button>
      </div>

      <!-- Unified 2-column broadsheet grid -->
      <div
        v-if="filteredBlogs.length"
        class="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-2"
      >
        <BlogsEditorialCard
          v-for="(blog, idx) in filteredBlogs"
          :key="blog.id"
          :blog="blog"
          :index="idx"
        />
      </div>

      <div
        v-else
        class="py-12 border-t border-(--rule) text-center flex flex-col items-center gap-3"
      >
        <p class="font-serif text-xl text-(--ink)">
          No dispatches found for "{{ selectedTag }}".
        </p>
        <button
          type="button"
          class="font-mono text-xs uppercase tracking-[0.14em] text-(--navy) underline cursor-pointer"
          @click="selectedTag = 'All'"
        >
          Reset filter
        </button>
      </div>
    </BlogsDataStateRenderer>
  </div>
</template>
