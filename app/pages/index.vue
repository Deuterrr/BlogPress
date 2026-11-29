<script setup lang="ts">
/**
 * BlogPress editorial home page: sticky curtain-reveal hero showcase followed by
 * an asymmetric 8/4 split for Latest Stories, accessible topic filters, and
 * a sticky warm-cream Announcements & In Focus sidebar.
 */
import type { BlogDto } from '~~/shared/types/blog'

const { blogs, fetchStatus } = useBlogs('home-blogs')

const selectedTag = ref('All')

const featuredBlogs = computed(() => blogs.value.slice(0, 5))

// Derive compact unique topic filters across desktop and mobile without
// burying filter controls inside desktop-only header navigation.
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
      if (collected.length >= 8) break
    }
    if (collected.length >= 8) break
  }

  return ['All', ...collected]
})

watch(availableTags, (tags) => {
  if (!tags.includes(selectedTag.value)) {
    selectedTag.value = 'All'
  }
})

const filteredBlogs = computed<BlogDto[]>(() => {
  if (selectedTag.value === 'All') {
    return blogs.value
  }
  const target = selectedTag.value.toLowerCase()
  return blogs.value.filter((blog) =>
    blog.tags.some((tag) => tag.toLowerCase() === target),
  )
})

const leadBlog = computed(() => filteredBlogs.value[0] ?? null)
const gridBlogs = computed(() => filteredBlogs.value.slice(1))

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

// Prioritize posts with cover images for the square In Focus visual column.
const visualDispatches = computed(() => {
  const withImage = blogs.value.filter((b) => Boolean(b.image))
  const withoutImage = blogs.value.filter((b) => !b.image)
  return [...withImage, ...withoutImage].slice(0, 4)
})
</script>

<template>
  <div class="flex-1 flex flex-col">
    <BlogsDataStateRenderer :fetch-status="fetchStatus">
      <template #loading>
        <div class="w-full px-6 md:px-10 py-12 border-l-4 lg:border-l-8 border-l-(--gold) flex flex-col gap-12">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center animate-pulse">
            <div class="lg:col-span-5 flex flex-col gap-4">
              <div class="h-4 w-32 bg-(--light-grey)" />
              <div class="h-12 w-full bg-(--light-grey)" />
              <div class="h-12 w-3/4 bg-(--light-grey)" />
              <div class="h-16 w-full bg-(--light-cream)" />
            </div>
            <div class="lg:col-span-7 aspect-[16/10] bg-(--light-cream)" />
          </div>
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 animate-pulse">
            <div class="lg:col-span-8 h-80 bg-(--light-cream)" />
            <div class="lg:col-span-4 h-80 bg-(--light-cream)" />
          </div>
        </div>
      </template>

      <template #empty>
        <section class="w-full px-6 md:px-10 py-20 border-l-4 lg:border-l-8 border-l-(--gold) flex flex-col items-start gap-6">
          <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.2em] text-(--dark-blue-soft)">
            Blogpress Archive
          </span>
          <h1 class="font-[Helvetica] text-4xl lg:text-5xl leading-[1.05] tracking-[-0.03em] text-(--dark-blue) max-w-2xl">
            No dispatches have been published yet.
          </h1>
          <p class="font-[Inter-Regular] text-base leading-relaxed text-(--dark-grey) max-w-xl">
            Start the first campus issue by publishing a story, announcement, or technical write-up.
          </p>
          <NuxtLink to="/create-post" class="editorial-btn">
            <span>Write the First Post</span>
            <span class="editorial-btn-arrow" aria-hidden="true">→</span>
          </NuxtLink>
        </section>
      </template>

      <HomeHeroShowcase :blogs="featuredBlogs" />

      <!-- Curtain-reveal editorial sheet sliding cleanly above the sticky hero -->
      <section
        id="latest-stories"
        class="relative z-10 bg-(--white) border-t border-(--light-grey) border-l-4 lg:border-l-8 border-l-(--gold) shadow-[0_-12px_32px_rgba(20,44,71,0.08)]"
      >
        <div class="w-full px-6 md:px-10 py-14 lg:py-20">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-start">
            <div class="lg:col-span-8 flex flex-col gap-12">
              <!-- Section heading & accessible topic filter bar (visible on desktop & mobile) -->
              <div class="flex flex-col gap-5 border-b border-(--light-grey) pb-6">
                <div class="flex flex-wrap items-baseline justify-between gap-4">
                  <h2 class="font-[Helvetica] text-3xl lg:text-4xl tracking-[-0.02em] text-(--dark-blue)">
                    Latest Stories
                  </h2>
                  <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--dark-grey)">
                    {{ filteredBlogs.length }} {{ filteredBlogs.length === 1 ? 'Story' : 'Stories' }}
                  </span>
                </div>

                <div
                  v-if="availableTags.length > 1"
                  class="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-2 pb-1 sm:pb-0"
                  role="group"
                  aria-label="Filter latest stories by topic"
                >
                  <button
                    v-for="tag in availableTags"
                    :key="tag"
                    type="button"
                    :aria-pressed="selectedTag === tag"
                    class="shrink-0 px-3 py-1.5 text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] border transition-colors duration-300 cursor-pointer focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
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
              </div>

              <HomeEditorialCard
                v-if="leadBlog"
                :key="`lead-${leadBlog.id}-${selectedTag}`"
                :blog="leadBlog"
                variant="lead"
              />

              <div v-if="gridBlogs.length" class="border-t border-(--light-grey) pt-12">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-14 lg:gap-y-16 items-start">
                  <HomeEditorialCard
                    v-for="(blog, idx) in gridBlogs"
                    :key="blog.id"
                    :blog="blog"
                    variant="grid"
                    :aspect-variant="gridAspectVariant(idx)"
                  />
                </div>
              </div>

              <div class="border-t border-(--light-grey) pt-8 flex flex-wrap items-center justify-between gap-4">
                <NuxtLink to="/blogs" class="editorial-btn">
                  <span>Explore All Articles</span>
                  <span class="editorial-btn-arrow" aria-hidden="true">→</span>
                </NuxtLink>
                <NuxtLink
                  to="/about"
                  class="editorial-link text-xs font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey) hover:text-(--dark-blue)"
                >
                  About Blogpress
                </NuxtLink>
              </div>
            </div>

            <div class="lg:col-span-4">
              <HomeEditorialSidebar
                :announcements="announcements"
                :dispatches="visualDispatches"
              />
            </div>
          </div>
        </div>
      </section>
    </BlogsDataStateRenderer>
  </div>
</template>
