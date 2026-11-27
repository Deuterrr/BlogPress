<script setup lang="ts">
/**
 * Minimalist Warm Broadsheet archive search page combining debounced
 * SearchBar queries with exact tag faceting and editorial index rows.
 */
import type { BlogDto, TagDto } from '~~/shared/types/blog'
import {
  formatEditorialDate,
  formatIssueIndex,
  getAuthorLabel,
  getExcerpt,
} from '~/utils/editorial'
import * as fontStyles from '~/utils/fontStyles'
import { pageContainer } from '~/utils/layout'

const results = ref<BlogDto[]>([])
const isLoading = ref(false)
const searchError = ref<string | null>(null)
const selectedTag = ref<string>('')
const activeQuery = ref<string>('')

const { data: tags } = await useAsyncData<TagDto[]>(
  'search-tags',
  () => $fetch<TagDto[]>('/api/tags'),
  { default: () => [] },
)

const hasSearched = computed(() => Boolean(activeQuery.value.trim() || selectedTag.value))

function toggleTag(tagName: string) {
  selectedTag.value = selectedTag.value === tagName ? '' : tagName
}
</script>

<template>
  <div :class="[pageContainer, 'pt-10 pb-8 flex flex-col gap-10']">
    <header class="max-w-3xl flex flex-col gap-3">
      <p :class="fontStyles.kicker">
        Archive Lookup
      </p>
      <h1 :class="fontStyles.displayHero">
        Search the <span class="italic text-(--navy)">Bulletin</span>
      </h1>
      <p :class="fontStyles.editorialDeck">
        Find official announcements, workshop schedules, event recaps, or alumni stories
        across the campus archive.
      </p>
    </header>

    <section class="max-w-3xl flex flex-col gap-5">
      <SearchBar
        :selected-tag="selectedTag"
        @results="results = $event"
        @loading="isLoading = $event"
        @error="searchError = $event"
        @query-change="activeQuery = $event"
      />

      <div v-if="tags && tags.length" class="flex flex-wrap items-center gap-2">
        <span class="font-mono text-[11px] uppercase tracking-[0.14em] text-(--ink-faint) mr-1">
          Topics:
        </span>
        <button
          v-for="tag in tags"
          :key="tag.id"
          type="button"
          class="px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] border transition-colors cursor-pointer"
          :class="
            selectedTag === tag.name
              ? 'bg-(--navy) text-(--paper) border-(--navy)'
              : 'bg-transparent text-(--ink-muted) border-(--rule-strong) hover:border-(--navy) hover:text-(--ink)'
          "
          @click="toggleTag(tag.name)"
        >
          {{ tag.name }}
        </button>
      </div>
    </section>

    <!-- Results area -->
    <section class="pt-4 border-t border-(--rule)">
      <div v-if="isLoading" class="py-12 flex flex-col gap-4 animate-pulse">
        <div v-for="n in 3" :key="n" class="py-6 border-b border-(--rule) flex flex-col gap-2.5">
          <div class="h-3 w-28 bg-(--paper-soft)" />
          <div class="h-7 w-2/3 bg-(--paper-soft)" />
          <div class="h-4 w-5/6 bg-(--paper-soft)" />
        </div>
      </div>

      <div
        v-else-if="searchError"
        class="border border-(--rule) bg-(--paper-soft) p-8 text-center flex flex-col items-center gap-2"
      >
        <p class="font-mono text-[11px] uppercase tracking-[0.16em] text-(--crimson)">
          Search Error
        </p>
        <p class="font-sans text-sm text-(--ink-muted)">
          {{ searchError }}
        </p>
      </div>

      <div
        v-else-if="!hasSearched"
        class="py-14 flex flex-col gap-2 max-w-xl"
      >
        <p class="font-serif italic text-2xl text-(--ink-muted)">
          Start typing a keyword or pick a topic above to filter the archive.
        </p>
        <p class="font-sans text-sm text-(--ink-faint)">
          Searches across dispatch titles, descriptions, tags, and full article text.
        </p>
      </div>

      <div
        v-else-if="results.length === 0"
        class="py-14 flex flex-col items-start gap-3"
      >
        <p class="font-serif text-2xl text-(--ink)">
          No matching dispatches found.
        </p>
        <p class="font-sans text-sm text-(--ink-muted)">
          Try a broader keyword or clear the active topic filter.
        </p>
        <button
          v-if="selectedTag"
          type="button"
          class="font-mono text-xs uppercase tracking-[0.14em] text-(--navy) underline cursor-pointer"
          @click="selectedTag = ''"
        >
          Clear "{{ selectedTag }}" filter
        </button>
      </div>

      <div v-else class="flex flex-col">
        <p class="font-mono text-[11px] uppercase tracking-[0.16em] text-(--ink-faint) pb-4">
          {{ results.length }} {{ results.length === 1 ? 'Match' : 'Matches' }} Found
        </p>

        <div class="flex flex-col divide-y divide-(--rule) border-t border-(--rule)">
          <NuxtLink
            v-for="(blog, idx) in results"
            :key="blog.id"
            :to="`/blogs/${blog.id}`"
            class="group py-7 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline no-underline"
          >
            <div class="md:col-span-2 flex items-center gap-3">
              <span class="font-mono text-xs text-(--ink-faint)">
                {{ formatIssueIndex(idx) }}
              </span>
              <time
                :datetime="blog.timestamps.postedAt"
                class="font-mono text-xs text-(--ink-faint)"
              >
                {{ formatEditorialDate(blog.timestamps.postedAt) }}
              </time>
            </div>

            <div class="md:col-span-8 flex flex-col gap-2">
              <div v-if="blog.tags.length" class="flex flex-wrap gap-2">
                <span
                  v-for="tag in blog.tags"
                  :key="tag"
                  class="font-mono text-[10px] uppercase tracking-[0.16em] text-(--brass) font-medium"
                >
                  {{ tag }}
                </span>
              </div>
              <h2 :class="[fontStyles.cardTitle, 'group-hover:text-(--navy) transition-colors']">
                {{ blog.title }}
              </h2>
              <p :class="fontStyles.cardBody">
                {{ getExcerpt(blog) }}
              </p>
              <p class="font-sans text-xs text-(--ink-faint) pt-1">
                By {{ getAuthorLabel(blog) }}
              </p>
            </div>

            <div class="md:col-span-2 md:text-right">
              <span class="font-mono text-xs uppercase tracking-[0.14em] text-(--navy) opacity-70 group-hover:opacity-100 transition-opacity">
                Read →
              </span>
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>
