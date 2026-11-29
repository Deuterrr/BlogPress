<script setup lang="ts">
/**
 * Role-aware dashboard overview displaying summary counters and recent posts.
 * Uses useRequestFetch so SSR requests forward httpOnly JWT cookies cleanly.
 */
import type { BlogDto, DashboardSummaryDto } from '~~/shared/types/blog'
import { formatEditorialDate } from '~/utils/editorial'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const { user, isSuperAdmin } = useAuth()
const requestFetch = useRequestFetch()

const { data: summary, pending: summaryPending } = await useAsyncData<DashboardSummaryDto>(
  'dashboard-summary',
  () => requestFetch<DashboardSummaryDto>('/api/dashboard/summary'),
  {
    default: () => ({
      totalPosts: 0,
      draftPosts: 0,
      publishedPosts: 0,
      verifiedPosts: 0,
      unverifiedViewerPosts: 0,
      pendingApplications: 0,
    }),
  },
)

const { data: posts, pending: postsPending } = await useAsyncData<BlogDto[]>(
  'dashboard-recent-posts',
  () => requestFetch<BlogDto[]>('/api/dashboard/posts'),
  { default: () => [] },
)

const recentPosts = computed(() => (posts.value ?? []).slice(0, 6))
</script>

<template>
  <div class="flex flex-col gap-6">
    <!-- Welcome banner -->
    <section class="p-6 bg-(--paper-elevated) border border-(--rule) rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="flex flex-col gap-2">
        <div class="flex flex-wrap items-center gap-2">
          <span class="px-2 py-0.5 rounded bg-(--navy) text-(--paper) font-mono text-[0.65rem] uppercase tracking-[0.12em]">
            {{ isSuperAdmin ? 'Super Admin' : 'Author' }}
          </span>
          <span
            v-if="user?.isVerified"
            class="px-2 py-0.5 rounded border border-emerald-600/30 bg-emerald-50 text-emerald-800 font-mono text-[0.65rem] uppercase tracking-[0.1em]"
          >
            Verified Account
          </span>
          <span v-if="user?.organizationName" class="font-mono text-[0.68rem] uppercase tracking-[0.08em] text-(--ink-faint)">
            · {{ user.organizationName }}
          </span>
        </div>

        <h1 class="font-serif text-[1.85rem] leading-tight text-(--ink)">
          Welcome back, {{ user?.displayName || user?.email }}
        </h1>
        <p class="font-sans text-sm text-(--ink-muted)">
          {{
            isSuperAdmin
              ? 'Review author applications, verify viewer submissions, and publish campus dispatches.'
              : 'Create new drafts and publish your verified campus articles.'
          }}
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2.5 shrink-0">
        <NuxtLink
          to="/create-post"
          class="px-4 py-2.5 rounded-lg bg-(--ink) text-(--paper-elevated) font-sans text-xs font-medium no-underline hover:bg-(--navy) transition-colors"
        >
          + Create Post
        </NuxtLink>
        <NuxtLink
          to="/post"
          class="px-4 py-2.5 rounded-lg border border-(--rule-strong) bg-white text-(--ink) font-sans text-xs font-medium no-underline hover:border-(--navy) transition-colors"
        >
          {{ isSuperAdmin ? 'Manage All Posts' : 'Manage My Posts' }}
        </NuxtLink>
      </div>
    </section>

    <!-- Metric cards -->
    <section
      aria-label="Dashboard metrics"
      class="grid grid-cols-2 lg:grid-cols-4 gap-4"
    >
      <div class="p-5 bg-(--paper-elevated) border border-(--rule) rounded-xl flex flex-col gap-1.5">
        <span class="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-(--ink-faint)">
          {{ isSuperAdmin ? 'Total Posts' : 'My Total Posts' }}
        </span>
        <span class="font-serif text-3xl tabular-nums text-(--ink)">
          {{ summaryPending ? '—' : summary.totalPosts }}
        </span>
      </div>

      <div class="p-5 bg-(--paper-elevated) border border-(--rule) rounded-xl flex flex-col gap-1.5">
        <span class="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-(--ink-faint)">
          Drafts
        </span>
        <span class="font-serif text-3xl tabular-nums text-(--ink)">
          {{ summaryPending ? '—' : summary.draftPosts }}
        </span>
      </div>

      <div class="p-5 bg-(--paper-elevated) border border-(--rule) rounded-xl flex flex-col gap-1.5">
        <span class="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-(--ink-faint)">
          Published
        </span>
        <span class="font-serif text-3xl tabular-nums text-(--navy)">
          {{ summaryPending ? '—' : summary.publishedPosts }}
        </span>
      </div>

      <NuxtLink
        v-if="isSuperAdmin"
        to="/dashboard/approvals"
        class="p-5 bg-(--paper-elevated) border rounded-xl flex flex-col gap-1.5 no-underline transition-colors"
        :class="
          summary.pendingApplications > 0
            ? 'border-(--brass) hover:bg-(--paper-soft)'
            : 'border-(--rule) hover:border-(--navy)'
        "
      >
        <span class="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-(--ink-faint)">
          Pending Approvals
        </span>
        <div class="flex items-baseline justify-between gap-2">
          <span class="font-serif text-3xl tabular-nums text-(--ink)">
            {{ summaryPending ? '—' : summary.pendingApplications }}
          </span>
          <span class="font-mono text-[0.65rem] uppercase tracking-[0.1em] text-(--navy)">
            Review →
          </span>
        </div>
      </NuxtLink>

      <div
        v-else
        class="p-5 bg-(--paper-elevated) border border-(--rule) rounded-xl flex flex-col gap-1.5"
      >
        <span class="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-(--ink-faint)">
          Verified Posts
        </span>
        <span class="font-serif text-3xl tabular-nums text-emerald-700">
          {{ summaryPending ? '—' : summary.verifiedPosts }}
        </span>
      </div>
    </section>

    <!-- Super Admin alert strip when unverified viewer submissions wait for email confirmation -->
    <section
      v-if="isSuperAdmin && summary.unverifiedViewerPosts > 0"
      class="px-5 py-4 bg-amber-50 border border-amber-300/70 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <p class="font-sans text-xs sm:text-sm text-amber-900">
        There {{ summary.unverifiedViewerPosts === 1 ? 'is' : 'are' }}
        <strong class="font-semibold">{{ summary.unverifiedViewerPosts }}</strong>
        viewer {{ summary.unverifiedViewerPosts === 1 ? 'submission' : 'submissions' }} awaiting email verification before publication.
      </p>
      <NuxtLink
        to="/post?verified=false"
        class="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-amber-950 underline underline-offset-4 shrink-0"
      >
        View Unverified →
      </NuxtLink>
    </section>

    <!-- Recent posts list -->
    <section class="bg-(--paper-elevated) border border-(--rule) rounded-xl overflow-hidden">
      <div class="px-6 py-4 border-b border-(--rule) flex items-center justify-between gap-4">
        <h2 class="font-sans text-sm font-semibold text-(--ink)">
          {{ isSuperAdmin ? 'Recent Submissions & Posts' : 'My Recent Posts' }}
        </h2>
        <NuxtLink
          to="/post"
          class="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-(--navy) hover:text-(--ink) no-underline"
        >
          View All →
        </NuxtLink>
      </div>

      <div v-if="postsPending" class="p-6 text-sm text-(--ink-muted)">
        Loading posts...
      </div>

      <div v-else-if="recentPosts.length === 0" class="p-8 text-center flex flex-col items-center gap-3">
        <p class="font-sans text-sm text-(--ink-muted)">
          No posts yet. Start by writing a new draft.
        </p>
        <NuxtLink
          to="/create-post"
          class="px-4 py-2 rounded-lg bg-(--ink) text-(--paper-elevated) font-sans text-xs font-medium no-underline hover:bg-(--navy)"
        >
          Create Post
        </NuxtLink>
      </div>

      <ul v-else class="divide-y divide-(--rule)">
        <li
          v-for="item in recentPosts"
          :key="item.id"
          class="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-(--paper)/60 transition-colors"
        >
          <div class="min-w-0 flex flex-col gap-1">
            <div class="flex flex-wrap items-center gap-2">
              <NuxtLink
                :to="`/blogs/${item.id}`"
                class="font-serif text-lg leading-snug text-(--ink) hover:text-(--navy) no-underline truncate"
              >
                {{ item.title }}
              </NuxtLink>
            </div>
            <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[0.66rem] uppercase tracking-[0.08em] text-(--ink-faint)">
              <span>{{ item.author.displayName || item.author.email }}</span>
              <span>·</span>
              <span>{{ item.source }}</span>
              <span>·</span>
              <span>{{ formatEditorialDate(item.timestamps.postedAt) }}</span>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <span
              class="px-2 py-0.5 rounded font-mono text-[0.64rem] uppercase tracking-[0.08em]"
              :class="
                item.isVerified
                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-600/30'
                  : 'bg-amber-50 text-amber-800 border border-amber-500/40'
              "
            >
              {{ item.isVerified ? 'Verified' : 'Unverified' }}
            </span>

            <span
              class="px-2 py-0.5 rounded font-mono text-[0.64rem] uppercase tracking-[0.08em]"
              :class="
                item.status === 'published'
                  ? 'bg-(--navy) text-(--paper)'
                  : 'bg-(--paper-soft) text-(--ink-muted) border border-(--rule-strong)'
              "
            >
              {{ item.status }}
            </span>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>
