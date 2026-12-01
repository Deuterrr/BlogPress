<script setup lang="ts">
/**
 * Long-form dispatch reading view with optimal line measure, authority metadata
 * bar, clickable tag search links, and owner/Super Admin draft preview controls.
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
const { user, isSuperAdmin } = useAuth()
const requestFetch = useRequestFetch()

const blogId = computed(() => String(route.params.id ?? ''))

// Use requestFetch so SSR forwards httpOnly JWT cookies when previewing drafts.
const { data: blog, status, error, refresh } = await useAsyncData<BlogDto>(
  () => `blog-${blogId.value}`,
  () => requestFetch<BlogDto>(`/api/blogs/${blogId.value}`),
)

const { blogs: allBlogs } = useBlogs('article-more-blogs')

const relatedDispatches = computed(() =>
  allBlogs.value.filter((item) => item.id !== blogId.value).slice(0, 3),
)

const canManage = computed(() =>
  Boolean(isSuperAdmin.value || (user.value?.id && blog.value?.author.id === user.value.id)),
)

const isDeleting = ref(false)
const isPublishing = ref(false)
const actionError = ref<string | null>(null)

const formattedDate = computed(() => formatEditorialDate(blog.value?.timestamps.postedAt))
const readingTime = computed(() => estimateReadingTime(blog.value?.content))
const authorLabel = computed(() => (blog.value ? formatAuthorLabel(blog.value) : ''))
const isAnnouncement = computed(() => (blog.value ? isAnnouncementBlog(blog.value) : false))

const contentParagraphs = computed(() => {
  const raw = blog.value?.content?.trim() ?? ''
  if (!raw) return []
  return raw.split(/\n{2,}/).map((paragraph) => paragraph.trim()).filter(Boolean)
})

async function handlePublishNow() {
  if (!blog.value || isPublishing.value || !blog.value.isVerified) return
  isPublishing.value = true
  actionError.value = null
  try {
    await $fetch(`/api/blogs/${blog.value.id}/publish`, {
      method: 'PATCH',
      body: { status: 'published' },
    })
    await refresh()
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string }
    actionError.value =
      fetchErr.data?.statusMessage || fetchErr.statusMessage || 'Unable to publish this dispatch.'
  } finally {
    isPublishing.value = false
  }
}

async function handleDelete() {
  if (!blog.value || isDeleting.value) return
  isDeleting.value = true
  actionError.value = null
  try {
    await $fetch(`/api/blogs/${blog.value.id}`, { method: 'DELETE' })
    await router.push('/blogs')
  } catch {
    actionError.value = 'Unable to delete this dispatch. Please try again.'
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
          class="editorial-link font-mono text-[0.72rem] uppercase tracking-[0.12em] text-(--ink-muted) hover:text-(--navy) no-underline transition-colors"
        >
          ← Back to Board
        </NuxtLink>
        <NuxtLink
          to="/blogs"
          class="font-mono text-[0.72rem] uppercase tracking-[0.12em] text-(--ink-faint) hover:text-(--navy) no-underline transition-colors"
        >
          Archive
        </NuxtLink>
      </div>

      <!-- Loading state -->
      <div v-if="status === 'pending'" class="py-16 flex flex-col gap-6 animate-pulse">
        <div class="h-3 w-32 bg-(--paper-soft)" />
        <div class="h-14 w-full bg-(--paper-soft)" />
        <div class="h-14 w-3/4 bg-(--paper-soft)" />
        <div class="h-px w-full bg-(--rule) my-4" />
        <div class="h-4 w-full bg-(--paper-soft)" />
        <div class="h-4 w-full bg-(--paper-soft)" />
        <div class="h-4 w-2/3 bg-(--paper-soft)" />
      </div>

      <!-- Error / Not found state -->
      <div v-else-if="error || !blog" class="py-16 border-y border-(--rule) flex flex-col gap-4">
        <span class="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--ink-faint)">
          Dispatch Unavailable
        </span>
        <h1 class="font-serif text-[2.4rem] leading-tight text-(--ink)">
          This article could not be found.
        </h1>
        <p class="font-sans text-[0.95rem] text-(--ink-muted) max-w-md">
          The dispatch may have been archived, unpublished, or the link is no longer valid.
        </p>
        <NuxtLink
          to="/blogs"
          class="mt-2 w-fit px-5 py-2.5 bg-(--navy) text-(--paper) border border-(--navy) font-mono text-[0.72rem] uppercase tracking-[0.12em] no-underline hover:bg-(--navy-soft) hover:border-(--navy-soft) transition-colors"
        >
          Browse Archive
        </NuxtLink>
      </div>

      <!-- Article content -->
      <article v-else class="flex flex-col gap-10">
        <!-- Draft preview strip visible only to owner or Super Admin -->
        <div
          v-if="blog.status === 'draft'"
          class="p-4 sm:p-5 bg-(--paper-soft) border border-(--rule-strong) flex flex-col gap-3"
        >
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div class="flex flex-wrap items-center gap-2 font-mono text-[0.68rem] uppercase tracking-[0.1em]">
              <span class="px-2 py-0.5 border border-(--brass)/50 bg-(--brass)/15 text-(--brass) font-medium">
                Draft Preview
              </span>
              <span
                class="px-2 py-0.5 border"
                :class="
                  blog.isVerified
                    ? 'border-(--brass)/60 text-(--brass) font-medium'
                    : 'border-(--rule-strong) text-(--ink-faint)'
                "
              >
                {{ blog.isVerified ? 'Verified' : 'Unverified' }}
              </span>
              <span class="text-(--brass) font-medium">
                Source: {{ blog.source }}
              </span>
            </div>

            <div v-if="canManage" class="flex flex-wrap items-center gap-2">
              <NuxtLink
                to="/post"
                class="px-3 py-1.5 border border-(--rule-strong) bg-(--paper) font-mono text-[0.68rem] uppercase tracking-[0.1em] text-(--ink) no-underline hover:border-(--navy) transition-colors"
              >
                Manage in /post
              </NuxtLink>
              <NuxtLink
                :to="`/post/${blog.id}/edit`"
                class="px-3 py-1.5 border border-(--rule-strong) bg-(--paper) font-mono text-[0.68rem] uppercase tracking-[0.1em] text-(--ink) no-underline hover:border-(--navy) transition-colors"
              >
                Edit
              </NuxtLink>
              <button
                type="button"
                :disabled="isPublishing || !blog.isVerified"
                class="px-3.5 py-1.5 font-mono text-[0.68rem] uppercase tracking-[0.1em] transition-colors"
                :class="
                  blog.isVerified
                    ? 'bg-(--navy) text-(--paper) hover:bg-(--ink) cursor-pointer disabled:opacity-50'
                    : 'bg-(--paper) text-(--ink-faint) border border-(--rule) cursor-not-allowed'
                "
                @click="handlePublishNow"
              >
                {{ isPublishing ? 'Publishing...' : 'Publish Now' }}
              </button>
            </div>
          </div>

          <p
            v-if="!blog.isVerified"
            class="font-sans text-xs text-(--ink-muted)"
          >
            This viewer submission is awaiting email confirmation before it can be published on the public board.
          </p>
        </div>

        <header class="flex flex-col gap-6">
          <div v-if="blog.tags.length > 0" class="flex flex-wrap items-center gap-2.5">
            <NuxtLink
              v-for="tag in blog.tags"
              :key="tag"
              :to="{ path: '/search', query: { tag } }"
              class="inline-flex items-center gap-1.5 px-3 py-1 border border-(--rule) bg-(--paper-soft)/60 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-(--navy) hover:border-(--navy) hover:bg-(--paper-soft) transition-colors no-underline"
            >
              <span
                v-if="tag.toLowerCase() === 'announcement'"
                class="w-1.5 h-1.5 rounded-full bg-(--brass)"
                aria-hidden="true"
              />
              {{ tag }}
            </NuxtLink>
          </div>

          <h1 class="font-serif text-[2.45rem] sm:text-[3.3rem] lg:text-[3.7rem] leading-[1.06] tracking-[-0.02em] text-(--ink)">
            {{ blog.title }}
          </h1>

          <p
            v-if="blog.description"
            class="font-sans text-[1.08rem] sm:text-[1.15rem] leading-[1.65] text-(--ink-muted)"
          >
            {{ blog.description }}
          </p>

          <!-- Authority & publication metadata rule -->
          <div class="py-4 border-y border-(--rule) flex flex-wrap items-center justify-between gap-4">
            <div class="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono tabular-nums text-[0.72rem] uppercase tracking-[0.08em] text-(--ink-faint)">
              <span class="inline-flex items-center gap-2 text-(--ink)">
                <span
                  v-if="isAnnouncement"
                  class="w-1.5 h-1.5 rounded-full bg-(--brass)"
                  aria-hidden="true"
                />
                {{ authorLabel }}
              </span>
              <span v-if="blog.author.organizationName">· {{ blog.author.organizationName }}</span>
              <span v-if="formattedDate" aria-hidden="true">·</span>
              <span v-if="formattedDate">{{ formattedDate }}</span>
              <span aria-hidden="true">·</span>
              <span>{{ readingTime }}</span>
            </div>

            <button
              v-if="canManage"
              type="button"
              :disabled="isDeleting"
              class="px-3.5 py-1.5 border border-(--crimson) text-(--crimson) font-mono text-[0.68rem] uppercase tracking-[0.1em] cursor-pointer hover:bg-(--crimson) hover:text-(--paper) transition-colors disabled:opacity-50"
              @click="handleDelete"
            >
              {{ isDeleting ? 'Archiving...' : 'Delete Post' }}
            </button>
          </div>

          <p v-if="actionError" class="font-sans text-sm text-(--crimson)">
            {{ actionError }}
          </p>
        </header>

        <!-- Cover figure rendered strictly when imagery exists -->
        <figure v-if="blog.image" class="w-full overflow-hidden border border-(--rule) bg-(--paper-soft)">
          <img
            :src="blog.image"
            :alt="blog.title"
            class="w-full max-h-[520px] object-cover"
          >
        </figure>

        <!-- Long-form reading body -->
        <div class="max-w-[65ch] flex flex-col gap-6 font-sans text-[1.05rem] sm:text-[1.1rem] leading-[1.82] text-(--ink)">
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
      :class="[pageContainer, 'pt-8 border-t border-(--ink) flex flex-col gap-6']"
    >
      <div class="flex items-center justify-between gap-4">
        <span class="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--ink-faint)">
          More From The Board
        </span>
        <NuxtLink
          to="/blogs"
          class="font-mono text-[0.7rem] uppercase tracking-[0.12em] text-(--navy) hover:text-(--ink) transition-colors no-underline"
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
            <span class="font-mono tabular-nums text-[0.68rem] uppercase tracking-[0.1em] text-(--ink-faint)">
              {{ formatEditorialDate(item.timestamps.postedAt) }}
            </span>
            <h2 class="font-serif text-[1.45rem] leading-[1.18] text-(--ink) group-hover:text-(--navy) group-hover:italic transition-all">
              {{ item.title }}
            </h2>
          </div>
          <span class="font-mono text-[0.68rem] uppercase tracking-[0.1em] text-(--ink-faint) group-hover:text-(--navy) transition-colors">
            Read ↗
          </span>
        </NuxtLink>
      </div>
    </section>
  </div>
</template>
