<script setup lang="ts">
/**
 * Dashboard posts workspace at /post with Option B RBAC visibility:
 * Super Admin views and moderates all Author & Viewer posts with verification badges;
 * Authors manage and publish their own verified drafts.
 */
import type { BlogDto, PostSource, PostStatus } from '~~/shared/types/blog'
import { formatEditorialDate } from '~/utils/editorial'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const route = useRoute()
const { isSuperAdmin } = useAuth()
const requestFetch = useRequestFetch()

const statusFilter = ref<'all' | PostStatus>('all')
const verifiedFilter = ref<'all' | 'true' | 'false'>(
  route.query.verified === 'true'
    ? 'true'
    : route.query.verified === 'false'
      ? 'false'
      : 'all',
)
const sourceFilter = ref<'all' | PostSource>('all')

const actionError = ref<string | null>(null)
const actionSuccess = ref<string | null>(null)
const busyPostId = ref<string | null>(null)
const confirmDeleteId = ref<string | null>(null)

const {
  data: posts,
  pending,
  refresh,
} = await useAsyncData<BlogDto[]>(
  'dashboard-posts-list',
  () =>
    requestFetch<BlogDto[]>('/api/dashboard/posts', {
      query: {
        status: statusFilter.value,
        verified: isSuperAdmin.value ? verifiedFilter.value : 'all',
        source: isSuperAdmin.value ? sourceFilter.value : 'all',
      },
    }),
  {
    default: () => [],
    watch: [statusFilter, verifiedFilter, sourceFilter],
  },
)

async function togglePublish(post: BlogDto) {
  actionError.value = null
  actionSuccess.value = null

  if (post.status === 'draft' && !post.isVerified) {
    actionError.value = 'This post must be verified via email before it can be published.'
    return
  }

  const nextStatus: PostStatus = post.status === 'published' ? 'draft' : 'published'
  busyPostId.value = post.id

  try {
    await $fetch(`/api/blogs/${post.id}/publish`, {
      method: 'PATCH',
      body: { status: nextStatus },
    })
    actionSuccess.value =
      nextStatus === 'published'
        ? `"${post.title}" is now published on the public board.`
        : `"${post.title}" was moved back to draft.`
    await refresh()
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string }
    actionError.value =
      fetchErr.data?.statusMessage || fetchErr.statusMessage || 'Failed to update post status.'
  } finally {
    busyPostId.value = null
  }
}

async function handleDelete(post: BlogDto) {
  actionError.value = null
  actionSuccess.value = null
  busyPostId.value = post.id

  try {
    await $fetch(`/api/blogs/${post.id}`, { method: 'DELETE' })
    confirmDeleteId.value = null
    actionSuccess.value = `"${post.title}" has been archived.`
    await refresh()
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string }
    actionError.value =
      fetchErr.data?.statusMessage || fetchErr.statusMessage || 'Failed to delete post.'
  } finally {
    busyPostId.value = null
  }
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div class="flex flex-col gap-1">
        <h1 class="font-serif text-[2rem] leading-tight text-(--ink)">
          {{ isSuperAdmin ? 'All Posts' : 'My Posts' }}
        </h1>
        <p class="font-sans text-sm text-(--ink-muted)">
          {{
            isSuperAdmin
              ? 'All Author drafts and Viewer submissions with live email verification status.'
              : 'Drafts you create appear here as Verified and can be published anytime.'
          }}
        </p>
      </div>

      <NuxtLink
        to="/create-post"
        class="w-fit px-4 py-2.5 rounded-lg bg-(--ink) text-(--paper-elevated) font-sans text-xs font-medium no-underline hover:bg-(--navy) transition-colors"
      >
        + Create Post
      </NuxtLink>
    </div>

    <!-- Filter controls -->
    <div class="p-4 bg-(--paper-elevated) border border-(--rule) rounded-xl flex flex-wrap items-center gap-3">
      <div class="flex items-center gap-1.5">
        <span class="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-(--ink-faint) mr-1">
          Status
        </span>
        <button
          v-for="opt in (['all', 'draft', 'published'] as const)"
          :key="opt"
          type="button"
          class="px-3 py-1.5 rounded-md font-mono text-[0.68rem] uppercase tracking-[0.08em] cursor-pointer transition-colors"
          :class="
            statusFilter === opt
              ? 'bg-(--navy) text-(--paper)'
              : 'bg-(--paper) text-(--ink-muted) hover:text-(--ink)'
          "
          @click="statusFilter = opt"
        >
          {{ opt }}
        </button>
      </div>

      <template v-if="isSuperAdmin">
        <span class="hidden sm:inline-block h-5 w-px bg-(--rule)" aria-hidden="true" />

        <div class="flex items-center gap-1.5">
          <span class="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-(--ink-faint) mr-1">
            Verification
          </span>
          <button
            v-for="opt in ([
              { label: 'All', value: 'all' },
              { label: 'Verified', value: 'true' },
              { label: 'Unverified', value: 'false' },
            ] as const)"
            :key="opt.value"
            type="button"
            class="px-3 py-1.5 rounded-md font-mono text-[0.68rem] uppercase tracking-[0.08em] cursor-pointer transition-colors"
            :class="
              verifiedFilter === opt.value
                ? 'bg-(--navy) text-(--paper)'
                : 'bg-(--paper) text-(--ink-muted) hover:text-(--ink)'
            "
            @click="verifiedFilter = opt.value"
          >
            {{ opt.label }}
          </button>
        </div>

        <span class="hidden sm:inline-block h-5 w-px bg-(--rule)" aria-hidden="true" />

        <div class="flex items-center gap-1.5">
          <span class="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-(--ink-faint) mr-1">
            Source
          </span>
          <button
            v-for="opt in (['all', 'author', 'viewer'] as const)"
            :key="opt"
            type="button"
            class="px-3 py-1.5 rounded-md font-mono text-[0.68rem] uppercase tracking-[0.08em] cursor-pointer transition-colors"
            :class="
              sourceFilter === opt
                ? 'bg-(--navy) text-(--paper)'
                : 'bg-(--paper) text-(--ink-muted) hover:text-(--ink)'
            "
            @click="sourceFilter = opt"
          >
            {{ opt }}
          </button>
        </div>
      </template>
    </div>

    <!-- Action feedback banners -->
    <div
      v-if="actionError"
      role="alert"
      class="px-4 py-3 rounded-xl border border-(--crimson)/30 bg-(--crimson)/5 text-(--crimson) font-sans text-xs sm:text-sm"
    >
      {{ actionError }}
    </div>

    <div
      v-if="actionSuccess"
      role="status"
      class="px-4 py-3 rounded-xl border border-emerald-600/30 bg-emerald-50 text-emerald-900 font-sans text-xs sm:text-sm"
    >
      {{ actionSuccess }}
    </div>

    <!-- Posts table / list -->
    <div class="bg-(--paper-elevated) border border-(--rule) rounded-xl overflow-hidden">
      <div v-if="pending" class="p-8 text-sm text-(--ink-muted)">
        Loading posts...
      </div>

      <div
        v-else-if="posts.length === 0"
        class="p-10 text-center flex flex-col items-center gap-3"
      >
        <p class="font-sans text-sm text-(--ink-muted)">
          No posts match the current filters.
        </p>
        <NuxtLink
          to="/create-post"
          class="px-4 py-2 rounded-lg bg-(--ink) text-(--paper-elevated) font-sans text-xs font-medium no-underline hover:bg-(--navy)"
        >
          Create Post
        </NuxtLink>
      </div>

      <div v-else class="divide-y divide-(--rule)">
        <article
          v-for="post in posts"
          :key="post.id"
          class="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-(--paper)/50 transition-colors"
        >
          <div class="min-w-0 flex-1 flex flex-col gap-2">
            <div class="flex flex-wrap items-center gap-2">
              <span
                class="px-2 py-0.5 rounded font-mono text-[0.62rem] uppercase tracking-[0.08em]"
                :class="
                  post.isVerified
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-600/30'
                    : 'bg-amber-50 text-amber-800 border border-amber-500/40'
                "
              >
                {{ post.isVerified ? 'Verified' : 'Unverified' }}
              </span>

              <span
                class="px-2 py-0.5 rounded font-mono text-[0.62rem] uppercase tracking-[0.08em]"
                :class="
                  post.status === 'published'
                    ? 'bg-(--navy) text-(--paper)'
                    : 'bg-(--paper-soft) text-(--ink-muted) border border-(--rule-strong)'
                "
              >
                {{ post.status }}
              </span>

              <span class="px-2 py-0.5 rounded border border-(--rule) font-mono text-[0.62rem] uppercase tracking-[0.08em] text-(--ink-faint)">
                {{ post.source }}
              </span>

              <span class="font-mono text-[0.65rem] text-(--ink-faint)">
                {{ formatEditorialDate(post.timestamps.postedAt) }}
              </span>
            </div>

            <h2 class="font-serif text-[1.35rem] leading-snug text-(--ink)">
              <NuxtLink
                :to="`/blogs/${post.id}`"
                class="text-inherit hover:text-(--navy) no-underline"
              >
                {{ post.title }}
              </NuxtLink>
            </h2>

            <p v-if="post.description" class="font-sans text-xs sm:text-sm text-(--ink-muted) line-clamp-2">
              {{ post.description }}
            </p>

            <div class="flex flex-wrap items-center gap-x-3 gap-y-1 font-sans text-xs text-(--ink-muted)">
              <span>
                By <strong class="font-medium text-(--ink)">{{ post.author.displayName || post.author.email }}</strong>
              </span>
              <span v-if="post.author.email" class="font-mono text-[0.68rem] text-(--ink-faint)">
                {{ post.author.email }}
              </span>
              <span v-if="post.author.organizationName" class="text-(--ink-faint)">
                · {{ post.author.organizationName }}
              </span>
            </div>

            <p
              v-if="!post.isVerified"
              class="font-sans text-xs text-amber-800"
            >
              Awaiting email verification from submitter before this post can be published.
            </p>
          </div>

          <!-- Row actions -->
          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <NuxtLink
              :to="`/blogs/${post.id}`"
              class="px-3 py-1.5 rounded-lg border border-(--rule-strong) bg-white font-sans text-xs font-medium text-(--ink) hover:border-(--navy) no-underline transition-colors"
            >
              Preview
            </NuxtLink>

            <NuxtLink
              :to="`/post/${post.id}/edit`"
              class="px-3 py-1.5 rounded-lg border border-(--rule-strong) bg-white font-sans text-xs font-medium text-(--ink) hover:border-(--navy) no-underline transition-colors"
            >
              Edit
            </NuxtLink>

            <button
              v-if="post.status === 'draft'"
              type="button"
              :disabled="busyPostId === post.id || !post.isVerified"
              :title="!post.isVerified ? 'Submittter must verify email before publishing' : 'Publish post'"
              class="px-3 py-1.5 rounded-lg font-sans text-xs font-medium transition-colors"
              :class="
                post.isVerified
                  ? 'bg-(--navy) text-(--paper) hover:bg-(--ink) cursor-pointer disabled:opacity-50'
                  : 'bg-(--paper-soft) text-(--ink-faint) border border-(--rule) cursor-not-allowed'
              "
              @click="togglePublish(post)"
            >
              {{ busyPostId === post.id ? 'Updating...' : 'Publish' }}
            </button>

            <button
              v-else
              type="button"
              :disabled="busyPostId === post.id"
              class="px-3 py-1.5 rounded-lg border border-(--rule-strong) bg-white font-sans text-xs font-medium text-(--ink-muted) hover:border-(--ink) hover:text-(--ink) cursor-pointer transition-colors disabled:opacity-50"
              @click="togglePublish(post)"
            >
              {{ busyPostId === post.id ? 'Updating...' : 'Unpublish' }}
            </button>

            <template v-if="confirmDeleteId === post.id">
              <button
                type="button"
                :disabled="busyPostId === post.id"
                class="px-3 py-1.5 rounded-lg bg-(--crimson) text-white font-sans text-xs font-medium cursor-pointer disabled:opacity-50"
                @click="handleDelete(post)"
              >
                Confirm Delete
              </button>
              <button
                type="button"
                class="px-2.5 py-1.5 rounded-lg border border-(--rule-strong) font-sans text-xs text-(--ink-muted) cursor-pointer"
                @click="confirmDeleteId = null"
              >
                Cancel
              </button>
            </template>
            <button
              v-else
              type="button"
              class="px-3 py-1.5 rounded-lg border border-(--crimson)/30 text-(--crimson) font-sans text-xs font-medium hover:bg-(--crimson) hover:text-white cursor-pointer transition-colors"
              @click="confirmDeleteId = post.id"
            >
              Delete
            </button>
          </div>
        </article>
      </div>
    </div>
  </div>
</template>
