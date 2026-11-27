<script setup lang="ts">
/**
 * Single dispatch long-form reading view in Warm Broadsheet proportions,
 * with graceful optional cover photography and related campus dispatches.
 */
import type { BlogDto } from '~~/shared/types/blog'
import {
  estimateReadMinutes,
  formatEditorialDate,
  getAuthorLabel,
  isAnnouncement,
} from '~/utils/editorial'
import * as fontStyles from '~/utils/fontStyles'
import { pageContainer, readingContainer } from '~/utils/layout'

const route = useRoute()
const router = useRouter()
const { user } = useUserSession()

const blogId = computed(() => String(route.params.id ?? ''))

const { data: blog, status, error } = await useAsyncData<BlogDto>(
  () => `blog-${blogId.value}`,
  () => $fetch<BlogDto>(`/api/blogs/${blogId.value}`),
)

const { data: allBlogs } = await useAsyncData<BlogDto[]>(
  'article-related-blogs',
  () => $fetch<BlogDto[]>('/api/blogs'),
  { default: () => [] },
)

const relatedBlogs = computed(() =>
  (allBlogs.value ?? []).filter((item) => item.id !== blogId.value).slice(0, 2),
)

const isAuthor = computed(() =>
  Boolean(user.value?.id && blog.value?.author.id === user.value.id),
)

const isDeleting = ref(false)
const deleteError = ref<string | null>(null)

const formattedDate = computed(() =>
  formatEditorialDate(blog.value?.timestamps.postedAt, 'long'),
)

const readMinutes = computed(() =>
  blog.value ? estimateReadMinutes(blog.value.content) : 1,
)

const paragraphs = computed(() =>
  (blog.value?.content ?? '')
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean),
)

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
  <div class="w-full pt-8 pb-8 flex flex-col gap-16">
    <article :class="[readingContainer, 'flex flex-col gap-8']">
      <NuxtLink
        to="/"
        class="font-mono text-xs uppercase tracking-[0.14em] text-(--ink-faint) hover:text-(--navy) transition-colors no-underline w-fit"
      >
        ← Back to Bulletin Board
      </NuxtLink>

      <!-- Loading state -->
      <div v-if="status === 'pending'" class="py-12 flex flex-col gap-5 animate-pulse">
        <div class="h-3 w-28 bg-(--paper-soft)" />
        <div class="h-12 w-full bg-(--paper-soft)" />
        <div class="h-12 w-3/4 bg-(--paper-soft)" />
        <div class="h-4 w-2/3 bg-(--paper-soft) mt-2" />
        <div class="h-px w-full bg-(--rule) my-4" />
        <div class="space-y-3">
          <div class="h-4 w-full bg-(--paper-soft)" />
          <div class="h-4 w-full bg-(--paper-soft)" />
          <div class="h-4 w-5/6 bg-(--paper-soft)" />
        </div>
      </div>

      <!-- Not found / error state -->
      <div
        v-else-if="error || !blog"
        class="border border-(--rule) bg-(--paper-soft) p-8 sm:p-10 flex flex-col gap-4"
      >
        <p :class="fontStyles.kicker">
          Dispatch Unavailable
        </p>
        <h1 :class="fontStyles.displayTitle">
          This article could not be found.
        </h1>
        <p :class="fontStyles.bodyText">
          It may have been archived, removed, or the link may be out of date.
        </p>
        <NuxtLink
          to="/blogs"
          class="mt-2 font-mono text-xs uppercase tracking-[0.14em] text-(--navy) underline w-fit"
        >
          Browse Archive →
        </NuxtLink>
      </div>

      <!-- Editorial article body -->
      <template v-else>
        <header class="flex flex-col gap-5 pb-8 border-b border-(--rule)">
          <div v-if="blog.tags.length" class="flex flex-wrap items-center gap-2.5">
            <span
              v-for="tag in blog.tags"
              :key="tag"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 bg-(--paper-soft) border border-(--rule) font-mono text-[11px] uppercase tracking-[0.14em] text-(--navy)"
            >
              <span
                v-if="tag.toLowerCase() === 'announcement'"
                class="w-1.5 h-1.5 rounded-full bg-(--brass)"
              />
              {{ tag }}
            </span>
          </div>

          <h1 :class="fontStyles.displayHero">
            {{ blog.title }}
          </h1>

          <p
            v-if="blog.description"
            class="font-serif italic text-xl sm:text-[1.35rem] leading-[1.55] text-(--ink-muted)"
          >
            {{ blog.description }}
          </p>

          <div class="flex flex-wrap items-center justify-between gap-4 pt-3">
            <div class="flex flex-wrap items-center gap-2.5 text-sm text-(--ink-muted)">
              <span class="font-medium text-(--ink)">
                {{ getAuthorLabel(blog) }}
              </span>
              <span aria-hidden="true" class="text-(--ink-faint)">·</span>
              <time
                v-if="formattedDate"
                :datetime="blog.timestamps.postedAt"
                class="font-mono text-xs text-(--ink-faint)"
              >
                {{ formattedDate }}
              </time>
              <span aria-hidden="true" class="text-(--ink-faint)">·</span>
              <span class="font-mono text-xs text-(--ink-faint)">
                {{ readMinutes }} min read
              </span>
            </div>

            <button
              v-if="isAuthor"
              type="button"
              :disabled="isDeleting"
              class="px-4 py-2 border border-(--crimson) text-(--crimson) font-mono text-xs uppercase tracking-[0.12em] cursor-pointer hover:bg-(--crimson) hover:text-(--paper) transition-colors disabled:opacity-50"
              @click="handleDelete"
            >
              {{ isDeleting ? 'Deleting...' : 'Delete Dispatch' }}
            </button>
          </div>

          <p v-if="deleteError" class="text-sm text-(--crimson)">
            {{ deleteError }}
          </p>
        </header>

        <!-- Optional official notice callout stripe -->
        <div
          v-if="isAnnouncement(blog)"
          class="flex items-center gap-3 px-4 py-3 bg-(--paper-soft) border-l-2 border-(--brass)"
        >
          <span class="font-mono text-[11px] uppercase tracking-[0.16em] text-(--navy) font-medium">
            Official Campus Notice
          </span>
          <span class="text-xs text-(--ink-muted)">
            Published directly to the student bulletin board.
          </span>
        </div>

        <!-- Framed cover image (rendered only when present) -->
        <figure
          v-if="blog.image"
          class="w-full overflow-hidden border border-(--rule) bg-(--paper-soft)"
        >
          <img
            :src="blog.image"
            :alt="blog.title"
            class="w-full max-h-[480px] object-cover"
          >
        </figure>

        <!-- Long-form body prose -->
        <div class="flex flex-col gap-6">
          <p
            v-for="(paragraph, idx) in paragraphs"
            :key="idx"
            :class="[fontStyles.proseBody, 'whitespace-pre-line']"
          >
            {{ paragraph }}
          </p>
        </div>
      </template>
    </article>

    <!-- More from the Board -->
    <section
      v-if="relatedBlogs.length"
      :class="[pageContainer, 'pt-10 border-t border-(--ink) flex flex-col gap-6']"
    >
      <div class="flex items-end justify-between gap-4">
        <div class="flex flex-col gap-1">
          <p :class="fontStyles.kicker">
            Continue Reading
          </p>
          <h2 :class="fontStyles.displayTitle">
            More from the <span class="italic text-(--navy)">Board</span>
          </h2>
        </div>
        <NuxtLink
          to="/blogs"
          class="font-mono text-xs uppercase tracking-[0.14em] text-(--navy) hover:text-(--ink) transition-colors no-underline"
        >
          Full Archive →
        </NuxtLink>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-x-10">
        <BlogsEditorialCard
          v-for="(item, idx) in relatedBlogs"
          :key="item.id"
          :blog="item"
          :index="idx"
        />
      </div>
    </section>
  </div>
</template>
