<script setup lang="ts">
/** Unified filterable Swiss Gallery Archive replacing duplicate horizontal carousels. */
import type { TagDto } from '~~/shared/types/blog'
import { pageContainer } from '~/utils/layout'

const { blogs, fetchStatus, refresh } = useBlogs('all-blogs')

const { data: apiTags } = await useAsyncData<TagDto[]>(
  'archive-tags',
  () => $fetch<TagDto[]>('/api/tags'),
  { default: () => [] },
)

const selectedTag = ref<string>('All')
const sortOrder = ref<'newest' | 'oldest'>('newest')

const filterTags = computed(() => {
  const names = new Set<string>()
  for (const tag of apiTags.value ?? []) {
    names.add(tag.name)
  }
  for (const blog of blogs.value) {
    for (const tag of blog.tags) {
      names.add(tag)
    }
  }
  return ['All', ...Array.from(names)]
})

const filteredAndSortedBlogs = computed(() => {
  const filtered =
    selectedTag.value === 'All'
      ? blogs.value
      : blogs.value.filter((blog) =>
          blog.tags.some((t) => t.toLowerCase() === selectedTag.value.toLowerCase()),
        )

  return [...filtered].sort((a, b) => {
    const timeA = new Date(a.timestamps.postedAt).getTime()
    const timeB = new Date(b.timestamps.postedAt).getTime()
    return sortOrder.value === 'newest' ? timeB - timeA : timeA - timeB
  })
})
</script>

<template>
  <div :class="[pageContainer, 'py-10 sm:py-14 lg:py-16 flex flex-col gap-10']">
    <header class="flex flex-col gap-5 pb-8 border-b border-(--rule-strong)">
      <div class="flex flex-wrap items-center justify-between gap-3 font-editorial-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--ink-subtle)">
        <span>Complete Index</span>
        <span>{{ String(filteredAndSortedBlogs.length).padStart(2, '0') }} Dispatches</span>
      </div>

      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <h1 class="font-editorial-sans font-light text-[2.4rem] sm:text-[3.4rem] leading-[1.03] tracking-[-0.03em] text-(--ink)">
          The <span class="font-editorial-serif italic font-normal">Archive</span>
        </h1>
        <p class="font-editorial-sans text-[0.94rem] leading-[1.6] text-(--ink-muted) max-w-md md:text-right">
          Every published announcement, workshop brief, campus highlight, and alumni spotlight—indexed chronologically.
        </p>
      </div>
    </header>

    <!-- Controls: Tag filter strip + chronological toggle -->
    <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div class="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter archive by category">
        <button
          v-for="tag in filterTags"
          :key="tag"
          type="button"
          role="tab"
          :aria-selected="selectedTag === tag"
          class="px-3.5 py-1.5 border font-editorial-mono text-[0.7rem] uppercase tracking-[0.1em] cursor-pointer transition-colors"
          :class="
            selectedTag === tag
              ? 'bg-(--ink) text-(--surface) border-(--ink)'
              : 'bg-transparent text-(--ink-muted) border-(--rule) hover:border-(--ink) hover:text-(--ink)'
          "
          @click="selectedTag = tag"
        >
          {{ tag }}
        </button>
      </div>

      <div class="inline-flex items-center gap-2 shrink-0 self-start md:self-auto">
        <span class="font-editorial-mono text-[0.68rem] uppercase tracking-[0.12em] text-(--ink-subtle)">
          Order
        </span>
        <button
          type="button"
          class="px-3 py-1.5 border font-editorial-mono text-[0.7rem] uppercase tracking-[0.1em] cursor-pointer transition-colors"
          :class="
            sortOrder === 'newest'
              ? 'border-(--ink) text-(--ink)'
              : 'border-(--rule) text-(--ink-subtle) hover:text-(--ink)'
          "
          @click="sortOrder = 'newest'"
        >
          Newest
        </button>
        <button
          type="button"
          class="px-3 py-1.5 border font-editorial-mono text-[0.7rem] uppercase tracking-[0.1em] cursor-pointer transition-colors"
          :class="
            sortOrder === 'oldest'
              ? 'border-(--ink) text-(--ink)'
              : 'border-(--rule) text-(--ink-subtle) hover:text-(--ink)'
          "
          @click="sortOrder = 'oldest'"
        >
          Oldest
        </button>
      </div>
    </div>

    <BlogsDataStateRenderer :fetch-status="fetchStatus" @retry="refresh">
      <div v-if="filteredAndSortedBlogs.length === 0" class="py-16 border-y border-(--rule) flex flex-col gap-2">
        <span class="font-editorial-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--ink-subtle)">
          Filter Result · 00
        </span>
        <p class="font-editorial-serif text-[1.75rem] text-(--ink)">
          No dispatches match "{{ selectedTag }}".
        </p>
        <button
          type="button"
          class="mt-2 w-fit font-editorial-mono text-[0.72rem] uppercase tracking-[0.12em] text-(--ink) underline underline-offset-4 cursor-pointer"
          @click="selectedTag = 'All'"
        >
          Reset filter
        </button>
      </div>

      <div v-else class="flex flex-col border-t border-(--rule)">
        <BlogsEditorialIndexRow
          v-for="(blog, index) in filteredAndSortedBlogs"
          :key="blog.id"
          :blog="blog"
          :index="index"
        />
      </div>
    </BlogsDataStateRenderer>
  </div>
</template>
