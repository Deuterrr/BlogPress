<script setup lang="ts">
/**
 * Asymmetric 4/8 split Search Archive combining a sticky keyword/topic filter
 * rail with editorial result rows and reading-time metadata.
 */
import type { BlogDto, TagDto } from '~~/shared/types/blog'
import { estimateReadTime, formatEditorialDate, getAuthorLabel } from '~/utils/editorial'

const results = ref<BlogDto[]>([])
const isLoading = ref(false)
const searchError = ref<string | null>(null)
const selectedTag = ref<string>('')
const searchBarRef = ref<{ clearQuery: () => void } | null>(null)

const { data: tags } = await useAsyncData<TagDto[]>(
  'search-tags',
  () => $fetch<TagDto[]>('/api/tags'),
  { default: () => [] },
)

function toggleTag(tagName: string) {
  selectedTag.value = selectedTag.value === tagName ? '' : tagName
}

function clearAllFilters() {
  selectedTag.value = ''
  searchBarRef.value?.clearQuery()
}
</script>

<template>
  <div class="w-full px-6 md:px-10 py-10 lg:py-14 border-l-4 lg:border-l-8 border-l-(--gold) flex-1 flex flex-col gap-10">
    <header class="flex flex-col gap-4 border-b border-(--light-grey) pb-8">
      <nav aria-label="Breadcrumb" class="flex items-center gap-2 text-xs font-[Inter-Regular]">
        <NuxtLink to="/" class="editorial-link text-(--dark-grey) hover:text-(--dark-blue)">
          Home
        </NuxtLink>
        <span aria-hidden="true" class="text-(--gold)">/</span>
        <span class="text-(--dark-blue) font-[Inter-SemiBold]">Search</span>
      </nav>

      <div class="flex flex-wrap items-baseline justify-between gap-4">
        <h1 class="font-[Helvetica] text-4xl sm:text-5xl leading-[1.02] tracking-[-0.03em] text-(--dark-blue)">
          Search Archive
        </h1>
        <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--dark-grey)">
          {{ results.length }} {{ results.length === 1 ? 'Match' : 'Matches' }}
        </span>
      </div>
    </header>

    <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
      <!-- Sticky 4-column search & topic facet rail -->
      <aside
        aria-label="Search filters"
        class="lg:col-span-4 lg:sticky lg:top-28 lg:self-start bg-(--light-cream) border-t-2 border-(--gold) p-6 flex flex-col gap-6"
      >
        <SearchBar
          ref="searchBarRef"
          :selected-tag="selectedTag"
          @results="results = $event"
          @loading="isLoading = $event"
          @error="searchError = $event"
        />

        <div v-if="tags && tags.length" class="flex flex-col gap-3 border-t border-(--gold) pt-5">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--dark-blue)">
              Topic Facets
            </span>
            <button
              v-if="selectedTag"
              type="button"
              class="editorial-link text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-blue-soft) cursor-pointer"
              @click="clearAllFilters"
            >
              Clear
            </button>
          </div>

          <div
            class="flex flex-nowrap overflow-x-auto no-scrollbar lg:flex-wrap gap-2 pb-1 lg:pb-0"
            role="group"
            aria-label="Filter search results by tag"
          >
            <button
              v-for="tag in tags"
              :key="tag.id"
              type="button"
              :aria-pressed="selectedTag === tag.name"
              class="shrink-0 px-3 py-1.5 text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
              :class="
                selectedTag === tag.name
                  ? 'bg-(--dark-blue) text-(--white) border-(--dark-blue)'
                  : 'bg-(--white) text-(--dark-grey) border-(--light-grey) hover:border-(--dark-blue) hover:text-(--dark-blue)'
              "
              @click="toggleTag(tag.name)"
            >
              {{ tag.name }}
            </button>
          </div>
        </div>
      </aside>

      <!-- 8-column editorial results stream -->
      <section aria-label="Search results" class="lg:col-span-8">
        <div v-if="isLoading" class="text-(--dark-grey) py-8 font-[Inter-Regular]">
          Searching archive...
        </div>

        <div v-else-if="searchError" class="text-red-700 py-8 font-[Inter-Regular]">
          {{ searchError }}
        </div>

        <div v-else-if="results.length === 0" class="border-t border-(--light-grey) text-(--dark-grey) py-10 font-[Inter-Regular]">
          No results found. Type a keyword or pick a topic facet on the left to explore matching dispatches.
        </div>

        <div v-else class="flex flex-col divide-y divide-(--light-grey) border-t border-(--light-grey)">
          <article
            v-for="blog in results"
            :key="blog.id"
            class="editorial-table-row py-6 px-3 flex flex-col gap-2.5"
          >
            <div class="flex flex-wrap items-center gap-2 text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)">
              <time v-if="blog.timestamps.postedAt" :datetime="blog.timestamps.postedAt">
                {{ formatEditorialDate(blog.timestamps.postedAt) }}
              </time>
              <span aria-hidden="true" class="text-(--gold)">·</span>
              <span class="text-(--dark-blue-soft)">
                {{ blog.tags[0] || 'Editorial' }}
              </span>
              <span aria-hidden="true" class="text-(--light-grey)">·</span>
              <span>{{ estimateReadTime(blog.content || blog.description) }}</span>
              <span aria-hidden="true" class="text-(--light-grey)">·</span>
              <span>{{ getAuthorLabel(blog.author) }}</span>
            </div>

            <h2 class="font-[Inter-SemiBold] text-xl sm:text-2xl leading-snug text-(--dark-blue)">
              <NuxtLink :to="`/blogs/${blog.id}`" class="editorial-link text-inherit">
                {{ blog.title }}
              </NuxtLink>
            </h2>

            <p class="font-[Inter-Regular] text-[15px] leading-relaxed text-(--dark-grey) line-clamp-2 max-w-[68ch]">
              {{ blog.description || blog.content }}
            </p>
          </article>
        </div>
      </section>
    </div>
  </div>
</template>
