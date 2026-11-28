<script setup lang="ts">
/** Unified filterable and sortable editorial archive styled in Warm Broadsheet's palette. */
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
  <div :class="[pageContainer, 'pt-0 pb-10 sm:pb-14 lg:pb-16 flex flex-col gap-10']">
    <header class="broadsheet-rule-bottom flex flex-col gap-5 pt-8 sm:pt-10 lg:pt-12 pb-10">
      <h1 class="font-sans font-light text-[2.4rem] sm:text-[3.5rem] lg:text-[4.15rem] leading-[1.04] tracking-[-0.03em] text-(--ink) max-w-4xl">
        The <span class="font-serif italic font-normal text-(--navy)">Archive</span>
      </h1>
      <p class="font-sans text-[1.02rem] leading-[1.7] text-(--ink-muted) max-w-2xl">
        Every published announcement, workshop brief, campus highlight, and alumni spotlight—indexed chronologically.
      </p>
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
          class="px-3.5 py-1.5 border font-mono text-[0.7rem] uppercase tracking-[0.1em] cursor-pointer transition-colors"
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

      <div class="inline-flex items-center gap-2 shrink-0 self-start md:self-auto">
        <span class="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-(--ink-faint)">
          Order
        </span>
        <button
          type="button"
          class="px-3 py-1.5 border font-mono text-[0.7rem] uppercase tracking-[0.1em] cursor-pointer transition-colors"
          :class="
            sortOrder === 'newest'
              ? 'border-(--navy) text-(--navy)'
              : 'border-(--rule-strong) text-(--ink-faint) hover:border-(--navy) hover:text-(--ink)'
          "
          @click="sortOrder = 'newest'"
        >
          Newest
        </button>
        <button
          type="button"
          class="px-3 py-1.5 border font-mono text-[0.7rem] uppercase tracking-[0.1em] cursor-pointer transition-colors"
          :class="
            sortOrder === 'oldest'
              ? 'border-(--navy) text-(--navy)'
              : 'border-(--rule-strong) text-(--ink-faint) hover:border-(--navy) hover:text-(--ink)'
          "
          @click="sortOrder = 'oldest'"
        >
          Oldest
        </button>
      </div>
    </div>

    <BlogsDataStateRenderer :fetch-status="fetchStatus" @retry="refresh">
      <div v-if="filteredAndSortedBlogs.length === 0" class="py-16 border-y border-(--rule) flex flex-col gap-2">
        <span class="font-mono tabular-nums text-[0.7rem] uppercase tracking-[0.14em] text-(--ink-faint)">
          Filter Result · 00
        </span>
        <p class="font-serif text-[1.75rem] text-(--ink)">
          No dispatches match "{{ selectedTag }}".
        </p>
        <button
          type="button"
          class="mt-2 w-fit font-mono text-[0.72rem] uppercase tracking-[0.12em] text-(--navy) underline underline-offset-4 cursor-pointer"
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
