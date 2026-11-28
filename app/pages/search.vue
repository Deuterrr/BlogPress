<script setup lang="ts">
/**
 * Minimalist Swiss Gallery search page supporting debounced keyword lookup,
 * exact tag faceting, and URL query pre-selection (?q=...&tag=...).
 */
import type { BlogDto, TagDto } from '~~/shared/types/blog'
import { pageContainer } from '~/utils/layout'

const route = useRoute()

const initialQuery = typeof route.query.q === 'string' ? route.query.q : ''
const initialTag = typeof route.query.tag === 'string' ? route.query.tag : ''

const results = ref<BlogDto[]>([])
const isLoading = ref(false)
const searchError = ref<string | null>(null)
const selectedTag = ref<string>(initialTag)
const currentQuery = ref<string>(initialQuery)

const { data: tags } = await useAsyncData<TagDto[]>(
  'search-tags',
  () => $fetch<TagDto[]>('/api/tags'),
  { default: () => [] },
)

const hasActiveFilter = computed(() => Boolean(currentQuery.value.trim() || selectedTag.value))

function toggleTag(tagName: string) {
  selectedTag.value = selectedTag.value === tagName ? '' : tagName
}
</script>

<template>
  <div :class="[pageContainer, 'py-10 sm:py-14 lg:py-16 flex flex-col gap-12']">
    <header class="flex flex-col gap-4 pb-6 border-b border-(--rule)">
      <span class="font-editorial-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--ink-subtle)">
        Instant Retrieval
      </span>
      <h1 class="font-editorial-sans font-light text-[2.4rem] sm:text-[3.4rem] leading-[1.03] tracking-[-0.03em] text-(--ink)">
        Search the <span class="font-editorial-serif italic font-normal">Archive</span>
      </h1>
    </header>

    <div class="flex flex-col gap-6">
      <SearchBar
        :selected-tag="selectedTag"
        :initial-query="initialQuery"
        @results="results = $event"
        @loading="isLoading = $event"
        @error="searchError = $event"
        @query-change="currentQuery = $event"
      />

      <div v-if="tags && tags.length > 0" class="flex flex-wrap items-center gap-2">
        <span class="font-editorial-mono text-[0.68rem] uppercase tracking-[0.12em] text-(--ink-subtle) mr-2">
          Filter by Tag
        </span>
        <button
          v-for="tag in tags"
          :key="tag.id"
          type="button"
          class="inline-flex items-center gap-1.5 px-3.5 py-1.5 border font-editorial-mono text-[0.7rem] uppercase tracking-[0.1em] cursor-pointer transition-colors"
          :class="
            selectedTag === tag.name
              ? 'bg-(--ink) text-(--surface) border-(--ink)'
              : 'bg-transparent text-(--ink-muted) border-(--rule) hover:border-(--ink) hover:text-(--ink)'
          "
          @click="toggleTag(tag.name)"
        >
          <span
            v-if="tag.name.toLowerCase() === 'announcement'"
            class="w-1.5 h-1.5 rounded-full"
            :class="selectedTag === tag.name ? 'bg-(--surface)' : 'bg-(--accent-notice)'"
            aria-hidden="true"
          />
          {{ tag.name }}
        </button>
      </div>
    </div>

    <!-- Search status & editorial result list -->
    <section class="flex flex-col gap-4">
      <div v-if="isLoading">
        <BlogsSkeletonBlogs />
      </div>

      <div
        v-else-if="searchError"
        class="py-12 px-6 border border-(--rule) bg-(--surface-subtle) flex flex-col gap-2"
      >
        <span class="inline-flex items-center gap-2 font-editorial-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--ink)">
          <span class="w-1.5 h-1.5 rounded-full bg-(--accent-notice)" aria-hidden="true" />
          Search Unavailable
        </span>
        <p class="font-editorial-sans text-[0.94rem] text-(--ink-muted)">
          {{ searchError }}
        </p>
      </div>

      <div
        v-else-if="!hasActiveFilter"
        class="py-14 border-y border-(--rule) flex flex-col gap-2"
      >
        <span class="font-editorial-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--ink-subtle)">
          Ready to Query
        </span>
        <p class="font-editorial-serif text-[1.75rem] leading-snug text-(--ink)">
          Type a keyword or select a category tag above to inspect the archive.
        </p>
      </div>

      <div
        v-else-if="results.length === 0"
        class="py-14 border-y border-(--rule) flex flex-col gap-2"
      >
        <span class="font-editorial-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--ink-subtle)">
          00 Matches Found
        </span>
        <p class="font-editorial-serif text-[1.75rem] leading-snug text-(--ink)">
          No dispatches matched your current search criteria.
        </p>
        <p class="font-editorial-sans text-[0.92rem] text-(--ink-muted)">
          Try broader keywords or clear the active tag filter.
        </p>
      </div>

      <template v-else>
        <div class="flex items-center justify-between font-editorial-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--ink-subtle)">
          <span>{{ String(results.length).padStart(2, '0') }} Matches Found</span>
          <span v-if="selectedTag">Tag · {{ selectedTag }}</span>
        </div>

        <div class="flex flex-col border-t border-(--rule)">
          <BlogsEditorialIndexRow
            v-for="(blog, index) in results"
            :key="blog.id"
            :blog="blog"
            :index="index"
          />
        </div>
      </template>
    </section>
  </div>
</template>
