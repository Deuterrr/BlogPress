<script setup lang="ts">
/** Search page combining debounced SearchBar queries with exact tag filtering. */
import type { BlogDto, TagDto } from '~~/shared/types/blog'
import * as fontStyles from '~/utils/fontStyles'

const results = ref<BlogDto[]>([])
const isLoading = ref(false)
const searchError = ref<string | null>(null)
const selectedTag = ref<string>('')

const { data: tags } = await useAsyncData<TagDto[]>(
  'search-tags',
  () => $fetch<TagDto[]>('/api/tags'),
  { default: () => [] },
)

function toggleTag(tagName: string) {
  selectedTag.value = selectedTag.value === tagName ? '' : tagName
}
</script>

<template>
  <div class="flex flex-col w-full max-w-5xl mx-auto px-6 sm:px-12 py-12 gap-8">
    <div class="flex flex-col gap-2 items-center">
      <h1 :class="fontStyles.sectionTitle">
        SEARCH
      </h1>
      <div class="w-40 border-b-2 border-(--gold)" />
    </div>

    <div class="flex flex-col items-center gap-4">
      <SearchBar
        :selected-tag="selectedTag"
        @results="results = $event"
        @loading="isLoading = $event"
        @error="searchError = $event"
      />

      <div v-if="tags && tags.length" class="flex flex-wrap justify-center gap-2 max-w-2xl">
        <button
          v-for="tag in tags"
          :key="tag.id"
          type="button"
          class="px-3 py-1 text-sm font-[Inter-SemiBold] border transition-colors cursor-pointer"
          :class="
            selectedTag === tag.name
              ? 'bg-(--dark-blue) text-(--white) border-(--dark-blue)'
              : 'bg-(--light-cream) text-(--dark-blue-soft) border-(--gold) hover:bg-(--gold)'
          "
          @click="toggleTag(tag.name)"
        >
          {{ tag.name }}
        </button>
      </div>
    </div>

    <div v-if="isLoading" class="text-center text-(--dark-grey) py-8 font-[Inter-Regular]">
      Searching archive...
    </div>

    <div v-else-if="searchError" class="text-center text-red-700 py-8 font-[Inter-Regular]">
      {{ searchError }}
    </div>

    <div v-else-if="results.length === 0" class="text-center text-(--dark-grey) py-8 font-[Inter-Regular]">
      No results found. Try typing a keyword or picking a tag above.
    </div>

    <div v-else class="flex flex-col divide-y divide-(--light-grey)">
      <NuxtLink
        v-for="blog in results"
        :key="blog.id"
        :to="`/blogs/${blog.id}`"
        class="py-6 flex flex-col gap-2 no-underline group"
      >
        <div v-if="blog.tags.length" class="flex flex-wrap gap-2">
          <span
            v-for="tag in blog.tags"
            :key="tag"
            class="text-xs uppercase font-[Inter-SemiBold] text-(--dark-blue-soft) bg-(--light-cream) px-2 py-0.5"
          >
            {{ tag }}
          </span>
        </div>
        <h2 :class="[fontStyles.cardTitle, 'group-hover:text-(--dark-blue-soft) transition-colors']">
          {{ blog.title }}
        </h2>
        <p :class="[fontStyles.cardBody, 'text-(--dark-grey)']">
          {{ blog.description || blog.content }}
        </p>
      </NuxtLink>
    </div>
  </div>
</template>
