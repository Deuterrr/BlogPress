<script setup lang="ts">
/**
 * Long-form Swiss Gallery article reading view with optimal line measure,
 * authority metadata bar, clickable tag links, and related dispatches.
 */
import type { BlogDto } from '~~/shared/types/blog'
import {
  estimateReadingTime,
  formatAuthorLabel,
  formatEditorialDate,
  isAnnouncementBlog,
} from '~/utils/editorial'
import { pageContainer, readingContainer } from '~/utils/layout'

const route = useRoute()
const router = useRouter()
const { user } = useUserSession()

const blogId = computed(() => String(route.params.id ?? ''))

const { data: blog, status, error } = await useAsyncData<BlogDto>(
  () => `blog-${blogId.value}`,
  () => $fetch<BlogDto>(`/api/blogs/${blogId.value}`),
)

const { blogs: allBlogs } = useBlogs('article-more-blogs')

const relatedDispatches = computed(() =>
  allBlogs.value.filter((item) => item.id !== blogId.value).slice(0, 3),
)

const isAuthor = computed(() =>
  Boolean(user.value?.id && blog.value?.author.id === user.value.id),
)

const isDeleting = ref(false)
const deleteError = ref<string | null>(null)

const formattedDate = computed(() => formatEditorialDate(blog.value?.timestamps.postedAt))
const readingTime = computed(() => estimateReadingTime(blog.value?.content))
const authorLabel = computed(() => (blog.value ? formatAuthorLabel(blog.value) : ''))
const isAnnouncement = computed(() => (blog.value ? isAnnouncementBlog(blog.value) : false))

const contentParagraphs = computed(() => {
  const raw = blog.value?.content?.trim() ?? ''
  if (!raw) return []
  return raw.split(/\n{2,}/).map((paragraph) => paragraph.trim()).filter(Boolean)
})

async function handleDelete() {
  if (!blog.value || isDeleting.value) return
  isDeleting.value = true
  deleteError.value = null
  try {
    await $fetch(`/api/blogs/${blog.value.id}`, { method: 'DELETE' })
    await router.push('/blogs')
  } catch {
    deleteError.value = 'Unable to delete this dispatch. Please try again.'
  } finally {
    isDeleting.value = false
  }
}
</script>

<template>
  <div class="w-full py-10 sm:py-14 lg:py-16 flex flex-col gap-16">
    <div :class="readingContainer">
      <!-- Top navigation bar -->
      <div class="flex items-center justify-between gap-4 pb-10">
        <NuxtLink
          to="/"
          class="swiss-link font-editorial-mono text-[0.72rem] uppercase tracking-[0.12em] text-(--ink-muted) hover:text-(--ink) no-underline"
        >
          ← Back to Board
        </NuxtLink>
        <NuxtLink
          to="/blogs"
          class="font-editorial-mono text-[0.72rem] uppercase tracking-[0.12em] text-(--ink-subtle) hover:text-(--ink) no-underline transition-colors"
        >
          Archive
        </NuxtLink>
      </div>

      <!-- Loading state -->
      <div v-if="status === 'pending'" class="py-16 flex flex-col gap-6 animate-pulse">
        <div class="h-3 w-32 bg-(--surface-subtle)" />
        <div class="h-14 w-full bg-(--surface-subtle)" />
        <div class="h-14 w-3/4 bg-(--surface-subtle)" />
        <div class="h-px w-full bg-(--rule) my-4" />
        <div class="h-4 w-full bg-(--surface-subtle)" />
        <div class="h-4 w-full bg-(--surface-subtle)" />
        <div class="h-4 w-2/3 bg-(--surface-subtle)" />
      </div>

      <!-- Error / Not found state -->
      <div v-else-if="error || !blog" class="py-16 border-y border-(--rule) flex flex-col gap-4">
        <span class="font-editorial-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--ink-subtle)">
          Dispatch Unavailable
        </span>
        <h1 class="font-editorial-serif text-[2.4rem] leading-tight text-(--ink)">
          This article could not be found.
        </h1>
        <p class="font-editorial-sans text-[0.95rem] text-(--ink-muted) max-w-md">
          The dispatch may have been archived or the link is no longer valid.
        </p>
        <NuxtLink
          to="/blogs"
          class="mt-2 w-fit px-5 py-2.5 bg-(--ink) text-(--surface) border border-(--ink) font-editorial-mono text-[0.72rem] uppercase tracking-[0.12em] no-underline hover:bg-transparent hover:text-(--ink) transition-colors"
        >
          Browse Archive
        </NuxtLink>
      </div>

      <!-- Article content -->
      <article v-else class="flex flex-col gap-10">
        <header class="flex flex-col gap-6">
          <div v-if="blog.tags.length > 0" class="flex flex-wrap items-center gap-2.5">
            <NuxtLink
              v-for="tag in blog.tags"
              :key="tag"
              :to="{ path: '/search', query: { tag } }"
              class="inline-flex items-center gap-1.5 px-3 py-1 border border-(--rule) font-editorial-mono text-[0.68rem] uppercase tracking-[0.12em] text-(--ink-muted) hover:border-(--ink) hover:text-(--ink) transition-colors no-underline"
            >
              <span
                v-if="tag.toLowerCase() === 'announcement'"
                class="w-1.5 h-1.5 rounded-full bg-(--accent-notice)"
                aria-hidden="true"
              />
              {{ tag }}
            </NuxtLink>
          </div>

          <h1 class="font-editorial-serif text-[2.5rem] sm:text-[3.4rem] lg:text-[3.85rem] leading-[1.04] tracking-[-0.02em] text-(--ink)">
            {{ blog.title }}
          </h1>

          <p
            v-if="blog.description"
            class="font-editorial-sans text-[1.08rem] sm:text-[1.15rem] leading-[1.65] text-(--ink-muted)"
          >
            {{ blog.description }}
          </p>

          <!-- Authority & publication metadata rule -->
          <div class="py-4 border-y border-(--rule) flex flex-wrap items-center justify-between gap-4">
            <div class="flex flex-wrap items-center gap-x-4 gap-y-1 font-editorial-mono text-[0.72rem] uppercase tracking-[0.08em] text-(--ink-subtle)">
              <span class="inline-flex items-center gap-2 text-(--ink)">
                <span
                  v-if="isAnnouncement"
                  class="w-1.5 h-1.5 rounded-full bg-(--accent-notice)"
                  aria-hidden="true"
                />
                {{ authorLabel }}
              </span>
              <span v-if="formattedDate" aria-hidden="true">·</span>
              <span v-if="formattedDate">{{ formattedDate }}</span>
              <span aria-hidden="true">·</span>
              <span>{{ readingTime }}</span>
            </div>

            <button
              v-if="isAuthor"
              type="button"
              :disabled="isDeleting"
              class="px-3.5 py-1.5 border border-(--accent-notice) text-(--accent-notice) font-editorial-mono text-[0.68rem] uppercase tracking-[0.1em] cursor-pointer hover:bg-(--accent-notice) hover:text-(--surface) transition-colors disabled:opacity-50"
              @click="handleDelete"
            >
              {{ isDeleting ? 'Archiving...' : 'Delete Post' }}
            </button>
          </div>

          <p v-if="deleteError" class="font-editorial-sans text-sm text-(--accent-notice)">
            {{ deleteError }}
          </p>
        </header>

        <!-- Cover figure rendered strictly when imagery exists -->
        <figure v-if="blog.image" class="w-full overflow-hidden border border-(--rule) bg-(--surface-subtle)">
          <img
            :src="blog.image"
            :alt="blog.title"
            class="w-full max-h-[520px] object-cover"
          >
        </figure>

        <!-- Long-form reading body -->
        <div class="max-w-[65ch] flex flex-col gap-6 font-editorial-sans text-[1.05rem] sm:text-[1.1rem] leading-[1.82] text-(--ink)">
          <p
            v-for="(paragraph, idx) in contentParagraphs"
            :key="idx"
            class="whitespace-pre-line"
          >
            {{ paragraph }}
          </p>
        </div>
      </article>
    </div>

    <!-- Related dispatches footer band -->
    <section
      v-if="blog && relatedDispatches.length > 0"
      :class="[pageContainer, 'pt-8 border-t border-(--rule) flex flex-col gap-6']"
    >
      <div class="flex items-center justify-between gap-4">
        <span class="font-editorial-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--ink-subtle)">
          More From The Board
        </span>
        <NuxtLink
          to="/blogs"
          class="font-editorial-mono text-[0.7rem] uppercase tracking-[0.12em] text-(--ink-subtle) hover:text-(--ink) transition-colors no-underline"
        >
          View All →
        </NuxtLink>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 border-t border-(--rule) divide-y md:divide-y-0 md:divide-x divide-(--rule)">
        <NuxtLink
          v-for="item in relatedDispatches"
          :key="item.id"
          :to="`/blogs/${item.id}`"
          class="group py-6 md:px-6 first:md:pl-0 last:md:pr-0 flex flex-col justify-between gap-4 no-underline"
        >
          <div class="flex flex-col gap-2">
            <span class="font-editorial-mono text-[0.68rem] uppercase tracking-[0.1em] text-(--ink-subtle)">
              {{ formatEditorialDate(item.timestamps.postedAt) }}
            </span>
            <h2 class="font-editorial-serif text-[1.5rem] leading-[1.15] text-(--ink) group-hover:italic transition-all">
              {{ item.title }}
            </h2>
          </div>
          <span class="font-editorial-mono text-[0.68rem] uppercase tracking-[0.1em] text-(--ink-subtle) group-hover:text-(--ink) transition-colors">
            Read ↗
          </span>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
