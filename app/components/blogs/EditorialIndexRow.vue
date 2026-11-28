<script setup lang="ts">
/**
 * Signature Swiss Gallery Index dispatch row.
 * Designed to look complete in text-only form while gracefully showing a
 * crisp thumbnail preview whenever a cover image exists.
 */
import type { BlogDto } from '~~/shared/types/blog'
import {
  estimateReadingTime,
  formatAuthorLabel,
  formatEditorialDate,
  formatIndexNumber,
  isAnnouncementBlog,
} from '~/utils/editorial'

const props = defineProps<{
  blog: BlogDto
  index: number
}>()

const isAnnouncement = computed(() => isAnnouncementBlog(props.blog))
const indexLabel = computed(() => formatIndexNumber(props.index))
const dateLabel = computed(() => formatEditorialDate(props.blog.timestamps.postedAt))
const readingTime = computed(() => estimateReadingTime(props.blog.content))
const authorLabel = computed(() => formatAuthorLabel(props.blog))
const summaryText = computed(() => props.blog.description || props.blog.content)
</script>

<template>
  <NuxtLink
    :to="`/blogs/${blog.id}`"
    class="group grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 items-start py-7 sm:py-8 px-2 sm:px-3 -mx-2 sm:-mx-3 border-b border-(--rule) transition-colors duration-200 hover:bg-(--surface-subtle) no-underline"
  >
    <!-- Column 1: Zero-padded Swiss index & primary category -->
    <div class="md:col-span-3 flex md:flex-col items-center md:items-start justify-between md:justify-start gap-2.5 pt-1">
      <span class="font-editorial-mono text-[0.78rem] tracking-[0.08em] text-(--ink-subtle)">
        {{ indexLabel }}
      </span>

      <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1">
        <span
          v-if="isAnnouncement"
          class="inline-flex items-center gap-1.5 font-editorial-mono text-[0.68rem] uppercase tracking-[0.12em] text-(--ink)"
        >
          <span
            class="w-1.5 h-1.5 rounded-full bg-(--accent-notice) shrink-0"
            aria-hidden="true"
          />
          Announcement
        </span>

        <span
          v-for="tag in blog.tags.filter((t) => t.toLowerCase() !== 'announcement').slice(0, 2)"
          :key="tag"
          class="font-editorial-mono text-[0.68rem] uppercase tracking-[0.12em] text-(--ink-subtle)"
        >
          {{ tag }}
        </span>
      </div>
    </div>

    <!-- Column 2: Serif headline + concise sans excerpt -->
    <div class="md:col-span-6 flex flex-col gap-2.5 min-w-0">
      <h3 class="font-editorial-serif text-[1.65rem] sm:text-[1.95rem] leading-[1.12] tracking-[-0.01em] text-(--ink) group-hover:italic transition-all">
        {{ blog.title }}
      </h3>
      <p
        v-if="summaryText"
        class="font-editorial-sans text-[0.94rem] leading-[1.6] text-(--ink-muted) line-clamp-2"
      >
        {{ summaryText }}
      </p>
    </div>

    <!-- Column 3: Optional thumbnail + tabular metadata + arrow -->
    <div class="md:col-span-3 flex items-center md:items-end justify-between md:flex-col gap-3 md:text-right pt-1">
      <div
        v-if="blog.image"
        class="hidden sm:block w-24 h-16 overflow-hidden border border-(--rule) bg-(--surface-subtle) shrink-0"
      >
        <img
          :src="blog.image"
          :alt="blog.title"
          loading="lazy"
          class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        >
      </div>

      <div class="flex flex-col md:items-end gap-1">
        <span class="font-editorial-sans text-[0.82rem] font-medium text-(--ink)">
          {{ authorLabel }}
        </span>
        <span class="font-editorial-mono text-[0.7rem] uppercase tracking-[0.08em] text-(--ink-subtle)">
          {{ dateLabel }}<span v-if="dateLabel"> · </span>{{ readingTime }}
        </span>
      </div>

      <span
        class="font-editorial-mono text-sm text-(--ink-subtle) group-hover:text-(--ink) group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
        aria-hidden="true"
      >
        ↗
      </span>
    </div>
  </NuxtLink>
</template>
