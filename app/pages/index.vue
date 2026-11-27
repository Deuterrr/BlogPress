<script setup lang="ts">
/**
 * Home Bulletin Board ("The Warm Broadsheet").
 * Unifies the digital campus wall magazine into two focused bands:
 * 1. Asymmetric Lead Dispatch + Official Notices panel
 * 2. Filterable Campus Dispatches editorial grid
 */
import {
  estimateReadMinutes,
  formatEditorialDate,
  getAuthorLabel,
  getExcerpt,
  isAnnouncement,
} from '~/utils/editorial'
import * as fontStyles from '~/utils/fontStyles'
import { pageContainer } from '~/utils/layout'

const { blogs, fetchStatus, refresh } = useBlogs('home-blogs')

const selectedTag = ref<string>('All')

const todayEdition = computed(() =>
  new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }),
)

const announcements = computed(() => blogs.value.filter(isAnnouncement))

const leadBlog = computed(() => blogs.value[0] ?? null)

const pinnedNotices = computed(() => {
  const source = announcements.value.length > 0 ? announcements.value : blogs.value.slice(1)
  return source.slice(0, 4)
})

const availableTags = computed(() => {
  const set = new Set<string>()
  for (const blog of blogs.value) {
    for (const tag of blog.tags) {
      set.add(tag)
    }
  }
  const sorted = Array.from(set).sort((a, b) => {
    if (a.toLowerCase() === 'announcement') return -1
    if (b.toLowerCase() === 'announcement') return 1
    return a.localeCompare(b)
  })
  return ['All', ...sorted]
})

const feedBlogs = computed(() => {
  if (selectedTag.value !== 'All') {
    return blogs.value.filter((blog) =>
      blog.tags.some((t) => t.toLowerCase() === selectedTag.value.toLowerCase()),
    )
  }
  // Avoid repeating the lead dispatch immediately beneath itself when viewing All.
  return blogs.value.length > 1 ? blogs.value.slice(1) : blogs.value
})
</script>

<template>
  <div :class="[pageContainer, 'pt-6 pb-8 flex flex-col gap-12 sm:gap-16']">
    <!-- Compact broadsheet edition strip -->
    <div class="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-(--rule)">
      <p :class="fontStyles.kicker">
        Campus Wall Magazine · Informatics Edition
      </p>
      <p :class="fontStyles.monoMeta">
        {{ todayEdition }}
      </p>
    </div>

    <BlogsDataStateRenderer :fetch-status="fetchStatus" @retry="refresh">
      <!-- Band 1: Asymmetric Lead Dispatch + Official Notices -->
      <section
        v-if="leadBlog"
        aria-label="Featured dispatch and official notices"
        class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start"
      >
        <!-- Lead Dispatch (Left 8 columns) -->
        <article class="lg:col-span-8 flex flex-col gap-6">
          <div class="flex flex-wrap items-center gap-3">
            <span class="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-(--navy) font-medium">
              <span class="w-1.5 h-1.5 rounded-full bg-(--brass)" />
              Lead Dispatch
            </span>
            <span
              v-if="leadBlog.tags.length"
              class="font-mono text-[11px] uppercase tracking-[0.14em] text-(--ink-faint)"
            >
              · {{ leadBlog.tags.join(' / ') }}
            </span>
          </div>

          <NuxtLink
            :to="`/blogs/${leadBlog.id}`"
            class="group flex flex-col gap-5 no-underline"
          >
            <h1 :class="[fontStyles.displayHero, 'group-hover:text-(--navy) transition-colors']">
              {{ leadBlog.title }}
            </h1>

            <p :class="[fontStyles.editorialDeck, 'max-w-2xl']">
              {{ getExcerpt(leadBlog) }}
            </p>

            <div
              v-if="leadBlog.image"
              class="w-full aspect-[16/9] overflow-hidden bg-(--paper-soft) border border-(--rule) mt-1"
            >
              <img
                :src="leadBlog.image"
                :alt="leadBlog.title"
                class="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
              >
            </div>

            <div class="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-(--rule)">
              <div class="flex flex-wrap items-center gap-2.5 text-sm text-(--ink-muted)">
                <span class="font-medium text-(--ink)">
                  {{ getAuthorLabel(leadBlog) }}
                </span>
                <span aria-hidden="true" class="text-(--ink-faint)">·</span>
                <time
                  :datetime="leadBlog.timestamps.postedAt"
                  class="font-mono text-xs text-(--ink-faint)"
                >
                  {{ formatEditorialDate(leadBlog.timestamps.postedAt, 'long') }}
                </time>
                <span aria-hidden="true" class="text-(--ink-faint)">·</span>
                <span class="font-mono text-xs text-(--ink-faint)">
                  {{ estimateReadMinutes(leadBlog.content) }} min read
                </span>
              </div>

              <span class="font-mono text-xs uppercase tracking-[0.14em] text-(--navy) group-hover:translate-x-1 transition-transform">
                Read Full Dispatch →
              </span>
            </div>
          </NuxtLink>
        </article>

        <!-- Official Notices Rail (Right 4 columns) -->
        <aside
          aria-label="Official notices"
          class="lg:col-span-4 bg-(--paper-soft) border border-(--rule) p-6 sm:p-7 flex flex-col gap-5"
        >
          <div class="flex items-center justify-between gap-2 pb-3.5 border-b border-(--rule-strong)">
            <div class="flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-(--brass)" />
              <h2 class="font-mono text-[11px] uppercase tracking-[0.18em] font-medium text-(--navy)">
                Official Notices
              </h2>
            </div>
            <span class="font-mono text-[11px] text-(--ink-faint)">
              {{ String(pinnedNotices.length).padStart(2, '0') }}
            </span>
          </div>

          <div
            v-if="pinnedNotices.length"
            class="flex flex-col divide-y divide-(--rule)"
          >
            <NuxtLink
              v-for="notice in pinnedNotices"
              :key="notice.id"
              :to="`/blogs/${notice.id}`"
              class="group py-4 first:pt-0 last:pb-0 flex flex-col gap-1.5 no-underline"
            >
              <time
                :datetime="notice.timestamps.postedAt"
                class="font-mono text-[11px] text-(--ink-faint)"
              >
                {{ formatEditorialDate(notice.timestamps.postedAt) }}
              </time>
              <h3 class="font-serif text-[1.15rem] leading-[1.3] text-(--ink) group-hover:text-(--navy) transition-colors">
                {{ notice.title }}
              </h3>
              <p class="font-sans text-xs leading-[1.55] text-(--ink-muted) line-clamp-2">
                {{ getExcerpt(notice) }}
              </p>
            </NuxtLink>
          </div>

          <p v-else class="font-sans text-sm text-(--ink-muted)">
            No active official notices at the moment.
          </p>

          <NuxtLink
            to="/blogs"
            class="pt-3 border-t border-(--rule) font-mono text-[11px] uppercase tracking-[0.16em] text-(--navy) hover:text-(--ink) transition-colors no-underline w-fit"
          >
            Browse Full Archive →
          </NuxtLink>
        </aside>
      </section>

      <!-- Band 2: Unified Campus Dispatches with Inline Tag Filter -->
      <section aria-label="Campus dispatches" class="flex flex-col gap-8 pt-6 border-t border-(--ink)">
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div class="flex flex-col gap-1.5">
            <p :class="fontStyles.kicker">
              Latest from the Board
            </p>
            <h2 :class="fontStyles.displayTitle">
              Campus <span class="italic text-(--navy)">Dispatches</span>
            </h2>
          </div>

          <!-- Inline tag filters -->
          <div
            role="tablist"
            aria-label="Filter dispatches by category"
            class="flex flex-wrap gap-2"
          >
            <button
              v-for="tag in availableTags"
              :key="tag"
              type="button"
              role="tab"
              :aria-selected="selectedTag === tag"
              class="px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] border cursor-pointer transition-colors"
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
        </div>

        <div
          v-if="feedBlogs.length"
          class="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-2"
        >
          <BlogsEditorialCard
            v-for="(blog, idx) in feedBlogs"
            :key="blog.id"
            :blog="blog"
            :index="idx"
          />
        </div>

        <div
          v-else
          class="py-12 border-t border-(--rule) text-center flex flex-col items-center gap-3"
        >
          <p class="font-serif text-xl text-(--ink)">
            No dispatches under "{{ selectedTag }}".
          </p>
          <button
            type="button"
            class="font-mono text-xs uppercase tracking-[0.14em] text-(--navy) underline cursor-pointer"
            @click="selectedTag = 'All'"
          >
            Show all dispatches
          </button>
        </div>
      </section>
    </BlogsDataStateRenderer>
  </div>
</template>
