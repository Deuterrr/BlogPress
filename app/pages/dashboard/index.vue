<script setup lang="ts">
/**
 * Role-aware dashboard overview displaying the shared summary metrics grid
 * and recent posts rendered as transparent editorial list rows.
 */
import type { BlogDto, DashboardSummaryDto } from '~~/shared/types/blog'
import { formatEditorialDate } from '~/utils/editorial'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const { isSuperAdmin } = useAuth()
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
  <div class="flex flex-col gap-8">
    <!-- Shared summary metrics grid -->
    <DashboardMetricsGrid
      :summary="summary"
      :pending="summaryPending"
      :is-super-admin="isSuperAdmin"
    />

    <!-- Super Admin alert strip when unverified viewer submissions wait for email confirmation -->
    <section
      v-if="isSuperAdmin && summary.unverifiedViewerPosts > 0"
      class="px-5 py-4 bg-(--brass-soft)/45 border border-(--brass)/60 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
    >
      <p class="font-sans text-xs sm:text-sm text-(--ink)">
        There {{ summary.unverifiedViewerPosts === 1 ? 'is' : 'are' }}
        <strong class="font-semibold text-(--brass)">{{ summary.unverifiedViewerPosts }}</strong>
        viewer {{ summary.unverifiedViewerPosts === 1 ? 'submission' : 'submissions' }} awaiting email verification before publication.
      </p>
      <NuxtLink
        to="/post?verified=false"
        class="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-(--navy) underline underline-offset-4 shrink-0 hover:text-(--ink)"
      >
        View Unverified →
      </NuxtLink>
    </section>

    <!-- Recent posts list rendered as transparent editorial rows -->
    <section class="flex flex-col">
      <div class="pb-3.5 border-b border-(--rule-strong) flex items-end justify-between gap-4">
        <div class="flex flex-col gap-1">
          <span class="font-mono text-[0.64rem] uppercase tracking-[0.18em] font-medium text-(--brass)">
            Recent Activity
          </span>
          <h1 class="font-serif text-[1.65rem] leading-tight text-(--ink)">
            {{ isSuperAdmin ? 'Recent Submissions & Posts' : 'My Recent Posts' }}
          </h1>
        </div>

        <NuxtLink
          to="/post"
          class="editorial-link font-mono text-[0.68rem] uppercase tracking-[0.12em] text-(--navy) hover:text-(--ink) no-underline shrink-0"
        >
          View All →
        </NuxtLink>
      </div>

      <div v-if="postsPending" class="py-8 text-sm text-(--ink-muted)">
        Loading posts...
      </div>

      <div v-else-if="recentPosts.length === 0" class="py-10 border-b border-(--rule) text-center flex flex-col items-center gap-3">
        <p class="font-sans text-sm text-(--ink-muted)">
          No posts yet. Start by writing a new draft.
        </p>
        <NuxtLink
          to="/create-post"
          class="px-4 py-2 rounded-lg bg-(--navy) text-(--paper) font-sans text-xs font-medium no-underline hover:bg-(--ink) transition-colors"
        >
          Create Post
        </NuxtLink>
      </div>

      <ul v-else class="divide-y divide-(--rule) border-b border-(--rule) min-w-0">
        <li
          v-for="item in recentPosts"
          :key="item.id"
          class="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0"
        >
          <div class="flex-1 min-w-0 flex flex-col gap-1">
            <NuxtLink
              :to="`/blogs/${item.id}`"
              class="block font-serif text-[1.2rem] leading-snug text-(--ink) hover:text-(--navy) no-underline truncate"
            >
              {{ item.title }}
            </NuxtLink>
            <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[0.66rem] uppercase tracking-[0.08em] text-(--ink-faint) min-w-0">
              <span class="text-(--ink-muted) break-all">{{ item.author.displayName || item.author.email }}</span>
              <span>·</span>
              <span class="text-(--brass)">{{ item.source }}</span>
              <span>·</span>
              <span>{{ formatEditorialDate(item.timestamps.postedAt) }}</span>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <span
              class="px-2 py-0.5 rounded font-mono text-[0.62rem] uppercase tracking-[0.08em]"
              :class="
                item.isVerified
                  ? 'border border-(--brass)/60 text-(--brass) font-medium'
                  : 'border border-(--rule-strong) text-(--ink-faint)'
              "
            >
              {{ item.isVerified ? 'Verified' : 'Unverified' }}
            </span>

            <span
              class="px-2 py-0.5 rounded font-mono text-[0.62rem] uppercase tracking-[0.08em]"
              :class="
                item.status === 'published'
                  ? 'bg-(--brass)/15 text-(--brass) border border-(--brass)/50 font-medium'
                  : 'text-(--ink-muted) border border-(--rule-strong)'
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
