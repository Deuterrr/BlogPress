<script setup lang="ts">
/**
 * Minimalist archive search page supporting debounced keyword lookup,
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
  <div :class="[pageContainer, 'pt-0 pb-10 sm:pb-14 lg:pb-16 flex flex-col gap-12']">
    <header class="broadsheet-rule-bottom flex flex-col gap-5 pt-8 sm:pt-10 lg:pt-12 pb-10">
      <h1 class="font-sans font-light text-[2.4rem] sm:text-[3.5rem] lg:text-[4.15rem] leading-[1.04] tracking-[-0.03em] text-(--ink) max-w-4xl">
        Search the <span class="font-serif italic font-normal text-(--navy)">Archive</span>
      </h1>
      <p class="font-sans text-[1.02rem] leading-[1.7] text-(--ink-muted) max-w-2xl">
        Find official announcements, workshop schedules, event recaps, and student stories across the campus archive.
      </p>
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
        <span class="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-(--ink-faint) mr-2">
          Filter by Tag
        </span>
        <button
          v-for="tag in tags"
          :key="tag.id"
          type="button"
          class="inline-flex items-center gap-1.5 px-3.5 py-1.5 border font-mono text-[0.7rem] uppercase tracking-[0.1em] cursor-pointer transition-colors"
          :class="
            selectedTag === tag.name
              ? 'bg-(--navy) text-(--paper) border-(--navy)'
              : 'bg-transparent text-(--ink-muted) border-(--rule-strong) hover:border-(--navy) hover:text-(--ink)'
          "
          @click="toggleTag(tag.name)"
        >
          <span
            v-if="tag.name.toLowerCase() === 'announcement'"
            class="w-1.5 h-1.5 rounded-full"
            :class="selectedTag === tag.name ? 'bg-(--brass-soft)' : 'bg-(--brass)'"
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
        class="py-12 px-6 border border-(--rule) bg-(--paper-soft) flex flex-col gap-2"
      >
        <span class="inline-flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--crimson)">
          <span class="w-1.5 h-1.5 rounded-full bg-(--crimson)" aria-hidden="true" />
          Search Unavailable
        </span>
        <p class="font-sans text-[0.94rem] text-(--ink-muted)">
          {{ searchError }}
        </p>
      </div>

      <div
        v-else-if="!hasActiveFilter"
        class="py-14 border-y border-(--rule) flex flex-col gap-2"
      >
        <span class="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--ink-faint)">
          Ready to Query
        </span>
        <p class="font-serif text-[1.75rem] leading-snug text-(--ink)">
          Type a keyword or select a category tag above to inspect the archive.
        </p>
      </div>

      <div
        v-else-if="results.length === 0"
        class="py-14 border-y border-(--rule) flex flex-col gap-2"
      >
        <span class="font-mono tabular-nums text-[0.7rem] uppercase tracking-[0.14em] text-(--ink-faint)">
          00 Matches Found
        </span>
        <p class="font-serif text-[1.75rem] leading-snug text-(--ink)">
          No dispatches matched your current search criteria.
        </p>
        <p class="font-sans text-[0.92rem] text-(--ink-muted)">
          Try broader keywords or clear the active tag filter.
        </p>
      </div>

      <template v-else>
        <div class="flex items-center justify-between font-mono tabular-nums text-[0.7rem] uppercase tracking-[0.14em] text-(--ink-faint)">
          <span>{{ String(results.length).padStart(2, '0') }} Matches Found</span>
          <span v-if="selectedTag" class="text-(--navy)">Tag · {{ selectedTag }}</span>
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
