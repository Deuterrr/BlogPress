<script setup lang="ts">
/**
 * All Blogs archive page featuring Grid/Index view switching, Newest/Oldest sorting,
 * inline topic filtering, and a sticky warm-cream Announcements rail.
 */
import type { BlogDto } from '~~/shared/types/blog'
import { estimateReadTime, formatEditorialDate, getAuthorLabel } from '~/utils/editorial'

const { blogs, fetchStatus } = useBlogs('all-blogs')

const selectedTag = ref('All')
const viewMode = ref<'grid' | 'index'>('grid')
const sortOrder = ref<'newest' | 'oldest'>('newest')

const availableTags = computed(() => {
  const seen = new Set<string>()
  const collected: string[] = []

  for (const blog of blogs.value) {
    for (const rawTag of blog.tags) {
      const normalized = rawTag.trim()
      if (!normalized) continue
      const key = normalized.toLowerCase()
      if (!seen.has(key)) {
        seen.add(key)
        collected.push(normalized)
      }
    }
  }

  return ['All', ...collected]
})

watch(availableTags, (tags) => {
  if (!tags.includes(selectedTag.value)) {
    selectedTag.value = 'All'
  }
})

const filteredBlogs = computed<BlogDto[]>(() => {
  const byTag = selectedTag.value === 'All'
    ? blogs.value
    : blogs.value.filter((blog) =>
        blog.tags.some((tag) => tag.toLowerCase() === selectedTag.value.toLowerCase()),
      )

  return [...byTag].sort((a, b) => {
    const timeA = new Date(a.timestamps.postedAt).getTime() || 0
    const timeB = new Date(b.timestamps.postedAt).getTime() || 0
    return sortOrder.value === 'newest' ? timeB - timeA : timeA - timeB
  })
})

const gridAspectVariant = (idx: number) => {
  if (idx % 3 === 1) return 'portrait'
  if (idx % 3 === 2) return 'wide'
  return 'classic'
}

const announcements = computed(() =>
  blogs.value
    .filter((b) => b.tags.some((t) => t.toLowerCase() === 'announcement'))
    .slice(0, 4),
)

const formatItemIndex = (idx: number) => String(idx + 1).padStart(2, '0')
</script>

<template>
  <div class="w-full px-6 md:px-10 py-10 lg:py-14 border-l-4 lg:border-l-8 border-l-(--gold) flex-1 flex flex-col gap-10">
    <!-- Breadcrumb, controls bar, and topic filters -->
    <header class="flex flex-col gap-5 border-b border-(--light-grey) pb-8">
      <nav aria-label="Breadcrumb" class="flex items-center gap-2 text-xs font-[Inter-Regular]">
        <NuxtLink to="/" class="editorial-link text-(--dark-grey) hover:text-(--dark-blue)">
          Home
        </NuxtLink>
        <span aria-hidden="true" class="text-(--gold)">/</span>
        <span class="text-(--dark-blue) font-[Inter-SemiBold]">All Blogs</span>
      </nav>

      <div class="flex flex-wrap items-end justify-between gap-4">
        <div class="flex flex-col gap-2">
          <h1 class="font-[Helvetica] text-4xl sm:text-5xl leading-[1.02] tracking-[-0.03em] text-(--dark-blue)">
            All Blogs
          </h1>
          <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--dark-grey)">
            {{ filteredBlogs.length }} {{ filteredBlogs.length === 1 ? 'Article' : 'Articles' }}
          </span>
        </div>

        <div class="w-full sm:w-auto flex flex-wrap items-center justify-between sm:justify-end gap-3 sm:gap-4">
          <!-- View Mode switch -->
          <div
            role="group"
            aria-label="Archive view mode"
            class="inline-flex border border-(--light-grey)"
          >
            <button
              type="button"
              :aria-pressed="viewMode === 'grid'"
              class="px-3 py-1.5 text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
              :class="
                viewMode === 'grid'
                  ? 'bg-(--dark-blue) text-(--white)'
                  : 'bg-(--white) text-(--dark-grey) hover:text-(--dark-blue)'
              "
              @click="viewMode = 'grid'"
            >
              Grid
            </button>
            <button
              type="button"
              :aria-pressed="viewMode === 'index'"
              class="px-3 py-1.5 text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] border-l border-(--light-grey) transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
              :class="
                viewMode === 'index'
                  ? 'bg-(--dark-blue) text-(--white)'
                  : 'bg-(--white) text-(--dark-grey) hover:text-(--dark-blue)'
              "
              @click="viewMode = 'index'"
            >
              Index
            </button>
          </div>

          <!-- Sort switch -->
          <div
            role="group"
            aria-label="Sort articles by date"
            class="inline-flex border border-(--light-grey)"
          >
            <button
              type="button"
              :aria-pressed="sortOrder === 'newest'"
              class="px-3 py-1.5 text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
              :class="
                sortOrder === 'newest'
                  ? 'bg-(--dark-blue) text-(--white)'
                  : 'bg-(--white) text-(--dark-grey) hover:text-(--dark-blue)'
              "
              @click="sortOrder = 'newest'"
            >
              Newest
            </button>
            <button
              type="button"
              :aria-pressed="sortOrder === 'oldest'"
              class="px-3 py-1.5 text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] border-l border-(--light-grey) transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
              :class="
                sortOrder === 'oldest'
                  ? 'bg-(--dark-blue) text-(--white)'
                  : 'bg-(--white) text-(--dark-grey) hover:text-(--dark-blue)'
              "
              @click="sortOrder = 'oldest'"
            >
              Oldest
            </button>
          </div>
        </div>
      </div>

      <div
        v-if="availableTags.length > 1"
        class="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-2 pt-1 pb-1 sm:pb-0"
        role="group"
        aria-label="Filter archive by topic"
      >
        <button
          v-for="tag in availableTags"
          :key="tag"
          type="button"
          :aria-pressed="selectedTag === tag"
          class="shrink-0 px-3 py-1.5 text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
          :class="
            selectedTag === tag
              ? 'bg-(--dark-blue) text-(--white) border-(--dark-blue)'
              : 'bg-(--white) text-(--dark-grey) border-(--light-grey) hover:border-(--dark-blue) hover:text-(--dark-blue)'
          "
          @click="selectedTag = tag"
        >
          {{ tag }}
        </button>
      </div>
    </header>

    <BlogsDataStateRenderer :fetch-status="fetchStatus">
      <template #loading>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
          <div class="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div class="h-80 bg-(--light-cream)" />
            <div class="h-80 bg-(--light-cream)" />
          </div>
          <div class="lg:col-span-4 h-80 bg-(--light-cream)" />
        </div>
      </template>

      <template #empty>
        <div class="py-12 flex flex-col items-start gap-4">
          <p class="font-[Inter-Regular] text-base text-(--dark-grey)">
            No blog posts have been published yet.
          </p>
          <NuxtLink to="/create-post" class="editorial-btn">
            <span>Write a New Post</span>
            <span class="editorial-btn-arrow" aria-hidden="true">→</span>
          </NuxtLink>
        </div>
      </template>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
        <div class="lg:col-span-8">
          <p v-if="filteredBlogs.length === 0" class="font-[Inter-Regular] text-base text-(--dark-grey) py-8">
            No articles match the selected topic.
          </p>

          <!-- Grid Mode -->
          <div
            v-else-if="viewMode === 'grid'"
            class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-14 items-start"
          >
            <HomeEditorialCard
              v-for="(blog, idx) in filteredBlogs"
              :key="blog.id"
              :blog="blog"
              variant="grid"
              :aspect-variant="gridAspectVariant(idx)"
            />
          </div>

          <!-- Borderless Editorial Index Table Mode -->
          <div v-else class="flex flex-col border-t border-(--light-grey)">
            <div class="hidden md:grid md:grid-cols-12 gap-4 py-3 px-3 border-b border-(--light-grey) text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--dark-grey)">
              <div class="col-span-2">Date</div>
              <div class="col-span-6">Title &amp; Excerpt</div>
              <div class="col-span-2">Topic</div>
              <div class="col-span-2 text-right">Read Time</div>
            </div>

            <article
              v-for="blog in filteredBlogs"
              :key="blog.id"
              class="editorial-table-row border-b border-(--light-grey) py-5 px-3 grid grid-cols-1 md:grid-cols-12 gap-3 md:gap-4 items-baseline"
            >
              <div class="md:col-span-2 text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)">
                <time :datetime="blog.timestamps.postedAt">
                  {{ formatEditorialDate(blog.timestamps.postedAt) }}
                </time>
              </div>

              <div class="md:col-span-6 flex flex-col gap-1">
                <h2 class="font-[Inter-SemiBold] text-lg leading-snug text-(--dark-blue)">
                  <NuxtLink :to="`/blogs/${blog.id}`" class="editorial-link text-inherit">
                    {{ blog.title }}
                  </NuxtLink>
                </h2>
                <p class="font-[Inter-Regular] text-sm text-(--dark-grey) line-clamp-1">
                  {{ blog.description || blog.content }}
                </p>
                <span class="text-[11px] font-[Inter-Regular] uppercase tracking-[0.12em] text-(--dark-grey)">
                  By {{ getAuthorLabel(blog.author) }}
                </span>
              </div>

              <div class="md:col-span-2 text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-blue-soft)">
                {{ blog.tags[0] || 'Editorial' }}
              </div>

              <div class="md:col-span-2 md:text-right text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)">
                {{ estimateReadTime(blog.content || blog.description) }}
              </div>
            </article>
          </div>
        </div>

        <aside
          aria-label="Announcements"
          class="lg:col-span-4 lg:sticky lg:top-28 lg:self-start bg-(--light-cream) border-t-2 border-(--gold) p-6 lg:p-7 flex flex-col gap-8"
        >
          <section class="flex flex-col gap-4">
            <div class="flex items-baseline justify-between border-b border-(--gold) pb-2">
              <h2 class="font-[Inter-SemiBold] text-xs uppercase tracking-[0.2em] text-(--dark-blue)">
                Announcements
              </h2>
              <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)">
                {{ formatItemIndex(Math.max(0, announcements.length - 1)) }}
              </span>
            </div>

            <div v-if="announcements.length" class="flex flex-col gap-4">
              <article
                v-for="(item, idx) in announcements"
                :key="item.id"
                class="border-b border-(--gold) pb-4 last:border-b-0 last:pb-0 flex flex-col gap-1.5"
              >
                <div class="flex items-center gap-2 text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)">
                  <span class="text-(--dark-blue-soft)">{{ formatItemIndex(idx) }}</span>
                  <span aria-hidden="true" class="text-(--gold)">/</span>
                  <time :datetime="item.timestamps.postedAt">
                    {{ formatEditorialDate(item.timestamps.postedAt) }}
                  </time>
                </div>
                <h3 class="font-[Inter-SemiBold] text-base leading-snug text-(--dark-blue)">
                  <NuxtLink :to="`/blogs/${item.id}`" class="editorial-link text-inherit">
                    {{ item.title }}
                  </NuxtLink>
                </h3>
                <p class="font-[Inter-Regular] text-sm leading-relaxed text-(--dark-grey) line-clamp-2">
                  {{ item.description || item.content }}
                </p>
              </article>
            </div>

            <p v-else class="font-[Inter-Regular] text-sm leading-relaxed text-(--dark-grey)">
              No campus announcements have been tagged yet.
            </p>
          </section>

          <div class="border-t border-(--gold) pt-6">
            <NuxtLink to="/create-post" class="editorial-btn">
              <span>Submit a Story</span>
              <span class="editorial-btn-arrow" aria-hidden="true">→</span>
            </NuxtLink>
          </div>
        </aside>
      </div>
    </BlogsDataStateRenderer>
  </div>
</template>
