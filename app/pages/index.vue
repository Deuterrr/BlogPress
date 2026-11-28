<script setup lang="ts">
/**
 * Primary Digital Campus Wall Magazine board.
 * Organized into two Swiss-layout editorial bands styled in Warm Broadsheet's
 * palette: a masthead with pinned official notices and featured lead, followed
 * by a filterable numbered dispatch index.
 */
import {
  estimateReadingTime,
  formatAuthorLabel,
  formatEditorialDate,
  getExcerpt,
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
  <div :class="[pageContainer, 'pt-0 pb-10 sm:pb-14 lg:pb-16 flex flex-col gap-16 sm:gap-20']">
    <!-- Band 1: Editorial masthead, pinned official notices, and lead dispatch -->
    <section class="flex flex-col gap-10">
      <header class="broadsheet-rule-bottom flex flex-col gap-5 pt-8 sm:pt-10 lg:pt-12 pb-10">
        <h1 class="font-sans font-light text-[2.4rem] sm:text-[3.5rem] lg:text-[4.15rem] leading-[1.04] tracking-[-0.03em] text-(--ink) max-w-4xl">
          Official <span class="font-serif italic font-normal text-(--navy)">notices</span> &amp; campus <span class="font-serif italic font-normal text-(--navy)">dispatches</span>.
        </h1>
        <p class="font-sans text-[1.02rem] leading-[1.7] text-(--ink-muted) max-w-2xl">
          Authoritative updates from faculty, student leadership, and campus editors—structured for clarity and built to last.
        </p>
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
              <span class="inline-flex items-center gap-2 font-mono text-[0.7rem] uppercase tracking-[0.14em] font-medium text-(--navy)">
                <span class="w-1.5 h-1.5 rounded-full bg-(--brass)" aria-hidden="true" />
                Official Notices
              </span>
              <NuxtLink
                to="/search?tag=Announcement"
                class="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-(--ink-faint) hover:text-(--navy) transition-colors no-underline"
              >
                All Notices ↗
              </NuxtLink>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 border border-(--rule) bg-(--paper-soft)/60 divide-y md:divide-y-0 md:divide-x divide-(--rule)">
              <NuxtLink
                v-for="notice in announcements"
                :key="notice.id"
                :to="`/blogs/${notice.id}`"
                class="group p-5 sm:p-6 flex flex-col justify-between gap-4 hover:bg-(--paper-elevated) transition-colors no-underline"
              >
                <div class="flex flex-col gap-2.5">
                  <div class="flex items-center justify-between gap-2 font-mono tabular-nums text-[0.68rem] uppercase tracking-[0.1em] text-(--ink-faint)">
                    <span>{{ formatEditorialDate(notice.timestamps.postedAt) }}</span>
                    <span class="group-hover:text-(--navy) transition-colors" aria-hidden="true">↗</span>
                  </div>
                  <h2 class="font-serif text-[1.4rem] leading-[1.18] text-(--ink) group-hover:text-(--navy) group-hover:italic transition-all">
                    {{ notice.title }}
                  </h2>
                </div>
                <p class="font-sans text-[0.86rem] leading-[1.55] text-(--ink-muted) line-clamp-2">
                  {{ getExcerpt(notice) }}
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
              <div class="flex flex-wrap items-center gap-3 font-mono text-[0.7rem] uppercase tracking-[0.12em] text-(--ink-faint)">
                <span class="font-medium text-(--navy)">Lead Dispatch</span>
                <span aria-hidden="true">/</span>
                <span
                  v-if="isAnnouncementBlog(leadDispatch)"
                  class="inline-flex items-center gap-1.5 font-medium text-(--navy)"
                >
                  <span class="w-1.5 h-1.5 rounded-full bg-(--brass)" aria-hidden="true" />
                  Announcement
                </span>
                <span
                  v-for="tag in leadDispatch.tags.filter((t) => t.toLowerCase() !== 'announcement')"
                  :key="tag"
                  class="text-(--brass) font-medium"
                >
                  {{ tag }}
                </span>
              </div>

              <h2 class="font-serif text-[2.2rem] sm:text-[2.85rem] lg:text-[3.3rem] leading-[1.08] tracking-[-0.02em] text-(--ink) group-hover:text-(--navy) group-hover:italic transition-all">
                {{ leadDispatch.title }}
              </h2>

              <p class="font-sans text-[1rem] sm:text-[1.06rem] leading-[1.7] text-(--ink-muted) max-w-2xl">
                {{ getExcerpt(leadDispatch) }}
              </p>

              <div class="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 font-mono tabular-nums text-[0.72rem] uppercase tracking-[0.08em] text-(--ink-faint)">
                <span class="text-(--ink)">{{ formatAuthorLabel(leadDispatch) }}</span>
                <span aria-hidden="true">·</span>
                <span>{{ formatEditorialDate(leadDispatch.timestamps.postedAt) }}</span>
                <span aria-hidden="true">·</span>
                <span>{{ estimateReadingTime(leadDispatch.content) }}</span>
                <span class="ml-auto sm:ml-4 text-(--navy) group-hover:translate-x-1 transition-transform">
                  Read Dispatch →
                </span>
              </div>
            </div>

            <div
              v-if="leadDispatch.image"
              class="lg:col-span-5 aspect-[4/3] w-full overflow-hidden border border-(--rule) bg-(--paper-soft)"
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
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-(--ink)">
        <div class="flex flex-col gap-2">
          <span class="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--ink-faint)">
            Board Index
          </span>
          <h2 class="font-sans font-light text-[1.75rem] sm:text-[2.1rem] leading-none tracking-[-0.02em] text-(--ink)">
            Latest <span class="font-serif italic font-normal text-(--navy)">Dispatches</span>
          </h2>
        </div>

        <NuxtLink
          to="/blogs"
          class="editorial-link w-fit font-mono text-[0.72rem] uppercase tracking-[0.12em] text-(--navy) no-underline"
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
          class="px-3.5 py-1.5 border font-mono text-[0.7rem] uppercase tracking-[0.1em] cursor-pointer transition-colors"
          :class="
            activeTag === tag
              ? 'bg-(--navy) text-(--paper) border-(--navy)'
              : 'bg-transparent text-(--ink-muted) border-(--rule-strong) hover:border-(--navy) hover:text-(--ink)'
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
