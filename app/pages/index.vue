<script setup lang="ts">
/**
 * Primary Digital Campus Wall Magazine board.
 * Organized into two calm Swiss Gallery bands: a masthead with pinned official
 * notices and featured lead, followed by a filterable numbered dispatch index.
 */
import {
  estimateReadingTime,
  formatAuthorLabel,
  formatEditorialDate,
  isAnnouncementBlog,
} from '~/utils/editorial'
import { pageContainer } from '~/utils/layout'

const { blogs, fetchStatus, refresh } = useBlogs('home-blogs')

const activeTag = ref<string>('All')

const announcements = computed(() =>
  blogs.value.filter((blog) => isAnnouncementBlog(blog)).slice(0, 3),
)

const leadDispatch = computed(() => blogs.value[0] ?? null)

const availableTags = computed(() => {
  const unique = new Set<string>()
  for (const blog of blogs.value) {
    for (const tag of blog.tags) {
      unique.add(tag)
    }
  }
  return ['All', ...Array.from(unique)]
})

const filteredDispatches = computed(() => {
  if (activeTag.value === 'All') return blogs.value
  const target = activeTag.value.toLowerCase()
  return blogs.value.filter((blog) =>
    blog.tags.some((tag) => tag.toLowerCase() === target),
  )
})
</script>

<template>
  <div :class="[pageContainer, 'py-10 sm:py-14 lg:py-16 flex flex-col gap-16 sm:gap-20']">
    <!-- Band 1: Editorial masthead, pinned official notices, and lead dispatch -->
    <section class="flex flex-col gap-10">
      <header class="flex flex-col gap-6 pb-8 border-b border-(--rule-strong)">
        <div class="flex flex-wrap items-center justify-between gap-3 font-editorial-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--ink-subtle)">
          <span>Digital Wall Magazine · Informatics</span>
          <span v-if="blogs.length > 0">{{ String(blogs.length).padStart(2, '0') }} Active Dispatches</span>
        </div>

        <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <h1 class="font-editorial-sans font-light text-[2.4rem] sm:text-[3.4rem] lg:text-[4.25rem] leading-[1.03] tracking-[-0.03em] text-(--ink) max-w-4xl">
            Official <span class="font-editorial-serif italic font-normal">notices</span> &amp; campus <span class="font-editorial-serif italic font-normal">dispatches</span>.
          </h1>
          <p class="font-editorial-sans text-[0.92rem] leading-[1.65] text-(--ink-muted) max-w-sm lg:text-right">
            Authoritative updates from faculty, student leadership, and campus editors—structured for clarity and built to last.
          </p>
        </div>
      </header>

      <BlogsDataStateRenderer :fetch-status="fetchStatus" @retry="refresh">
        <div class="flex flex-col gap-12">
          <!-- Compact Pinned Official Notices ribbon -->
          <div
            v-if="announcements.length > 0"
            class="flex flex-col gap-4"
            aria-label="Pinned official announcements"
          >
            <div class="flex items-center justify-between gap-4">
              <span class="inline-flex items-center gap-2 font-editorial-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--ink)">
                <span class="w-1.5 h-1.5 rounded-full bg-(--accent-notice)" aria-hidden="true" />
                Official Notices
              </span>
              <NuxtLink
                to="/search?tag=Announcement"
                class="font-editorial-mono text-[0.7rem] uppercase tracking-[0.12em] text-(--ink-subtle) hover:text-(--ink) transition-colors no-underline"
              >
                All Notices ↗
              </NuxtLink>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 border border-(--rule) bg-(--surface-subtle)/60 divide-y md:divide-y-0 md:divide-x divide-(--rule)">
              <NuxtLink
                v-for="notice in announcements"
                :key="notice.id"
                :to="`/blogs/${notice.id}`"
                class="group p-5 sm:p-6 flex flex-col justify-between gap-4 hover:bg-(--surface-elevated) transition-colors no-underline"
              >
                <div class="flex flex-col gap-2.5">
                  <div class="flex items-center justify-between gap-2 font-editorial-mono text-[0.68rem] uppercase tracking-[0.1em] text-(--ink-subtle)">
                    <span>{{ formatEditorialDate(notice.timestamps.postedAt) }}</span>
                    <span class="group-hover:text-(--ink) transition-colors" aria-hidden="true">↗</span>
                  </div>
                  <h2 class="font-editorial-serif text-[1.45rem] leading-[1.15] text-(--ink) group-hover:italic transition-all">
                    {{ notice.title }}
                  </h2>
                </div>
                <p class="font-editorial-sans text-[0.86rem] leading-[1.55] text-(--ink-muted) line-clamp-2">
                  {{ notice.description || notice.content }}
                </p>
              </NuxtLink>
            </div>
          </div>

          <!-- Featured Lead Dispatch (adapts seamlessly to text-only or photographic posts) -->
          <NuxtLink
            v-if="leadDispatch"
            :to="`/blogs/${leadDispatch.id}`"
            class="group grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2 no-underline"
          >
            <div
              :class="leadDispatch.image ? 'lg:col-span-7' : 'lg:col-span-10'"
              class="flex flex-col gap-5"
            >
              <div class="flex flex-wrap items-center gap-3 font-editorial-mono text-[0.7rem] uppercase tracking-[0.12em] text-(--ink-subtle)">
                <span class="text-(--ink)">Lead Dispatch</span>
                <span aria-hidden="true">/</span>
                <span
                  v-if="isAnnouncementBlog(leadDispatch)"
                  class="inline-flex items-center gap-1.5 text-(--ink)"
                >
                  <span class="w-1.5 h-1.5 rounded-full bg-(--accent-notice)" aria-hidden="true" />
                  Announcement
                </span>
                <span
                  v-for="tag in leadDispatch.tags.filter((t) => t.toLowerCase() !== 'announcement')"
                  :key="tag"
                >
                  {{ tag }}
                </span>
              </div>

              <h2 class="font-editorial-serif text-[2.2rem] sm:text-[2.9rem] lg:text-[3.35rem] leading-[1.06] tracking-[-0.015em] text-(--ink) group-hover:italic transition-all">
                {{ leadDispatch.title }}
              </h2>

              <p class="font-editorial-sans text-[1rem] sm:text-[1.06rem] leading-[1.7] text-(--ink-muted) max-w-2xl">
                {{ leadDispatch.description || leadDispatch.content }}
              </p>

              <div class="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 font-editorial-mono text-[0.72rem] uppercase tracking-[0.08em] text-(--ink-subtle)">
                <span class="text-(--ink)">{{ formatAuthorLabel(leadDispatch) }}</span>
                <span aria-hidden="true">·</span>
                <span>{{ formatEditorialDate(leadDispatch.timestamps.postedAt) }}</span>
                <span aria-hidden="true">·</span>
                <span>{{ estimateReadingTime(leadDispatch.content) }}</span>
                <span class="ml-auto sm:ml-4 text-(--ink) group-hover:translate-x-1 transition-transform">
                  Read Dispatch →
                </span>
              </div>
            </div>

            <div
              v-if="leadDispatch.image"
              class="lg:col-span-5 aspect-[4/3] w-full overflow-hidden border border-(--rule) bg-(--surface-subtle)"
            >
              <img
                :src="leadDispatch.image"
                :alt="leadDispatch.title"
                class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              >
            </div>
          </NuxtLink>
        </div>
      </BlogsDataStateRenderer>
    </section>

    <!-- Band 2: Filterable Numbered Editorial Index -->
    <section v-if="blogs.length > 0" class="flex flex-col gap-6">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-(--rule-strong)">
        <div class="flex flex-col gap-2">
          <span class="font-editorial-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--ink-subtle)">
            Board Index
          </span>
          <h2 class="font-editorial-sans font-light text-[1.75rem] sm:text-[2.1rem] leading-none tracking-[-0.02em] text-(--ink)">
            Latest <span class="font-editorial-serif italic font-normal">Dispatches</span>
          </h2>
        </div>

        <NuxtLink
          to="/blogs"
          class="swiss-link w-fit font-editorial-mono text-[0.72rem] uppercase tracking-[0.12em] text-(--ink) no-underline"
        >
          Full Archive →
        </NuxtLink>
      </div>

      <!-- Inline tag filter strip -->
      <div class="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter dispatches by category">
        <button
          v-for="tag in availableTags"
          :key="tag"
          type="button"
          role="tab"
          :aria-selected="activeTag === tag"
          class="px-3.5 py-1.5 border font-editorial-mono text-[0.7rem] uppercase tracking-[0.1em] cursor-pointer transition-colors"
          :class="
            activeTag === tag
              ? 'bg-(--ink) text-(--surface) border-(--ink)'
              : 'bg-transparent text-(--ink-muted) border-(--rule) hover:border-(--ink) hover:text-(--ink)'
          "
          @click="activeTag = tag"
        >
          {{ tag }}
        </button>
      </div>

      <div class="flex flex-col border-t border-(--rule)">
        <BlogsEditorialIndexRow
          v-for="(blog, index) in filteredDispatches"
          :key="blog.id"
          :blog="blog"
          :index="index"
        />
      </div>
    </section>
  </div>
</template>
