<script setup lang="ts">
/**
 * Shared Warm Broadsheet summary metrics grid rendered on both the Dashboard
 * Overview and Account Profile screens. Highlights non-action labels and counts
 * in brass gold while keeping interactive review links in heritage navy.
 */
import type { DashboardSummaryDto } from '~~/shared/types/blog'

defineProps<{
  summary: DashboardSummaryDto
  pending?: boolean
  isSuperAdmin: boolean
}>()
</script>

<template>
  <section
    aria-label="Dashboard metrics"
    class="grid grid-cols-2 lg:grid-cols-4 gap-4"
  >
    <div class="p-5 bg-(--paper-soft) border border-(--rule) rounded-xl flex flex-col gap-1.5">
      <span class="font-mono text-[0.64rem] uppercase tracking-[0.16em] font-medium text-(--brass)">
        {{ isSuperAdmin ? 'Total Posts' : 'My Total Posts' }}
      </span>
      <span class="font-serif text-3xl tabular-nums text-(--ink)">
        {{ pending ? '—' : summary.totalPosts }}
      </span>
    </div>

    <div class="p-5 bg-(--paper-soft) border border-(--rule) rounded-xl flex flex-col gap-1.5">
      <span class="font-mono text-[0.64rem] uppercase tracking-[0.16em] font-medium text-(--brass)">
        Drafts
      </span>
      <span class="font-serif text-3xl tabular-nums text-(--ink)">
        {{ pending ? '—' : summary.draftPosts }}
      </span>
    </div>

    <div class="p-5 bg-(--paper-soft) border border-(--rule) rounded-xl flex flex-col gap-1.5">
      <span class="font-mono text-[0.64rem] uppercase tracking-[0.16em] font-medium text-(--brass)">
        Published
      </span>
      <span class="font-serif text-3xl tabular-nums text-(--brass)">
        {{ pending ? '—' : summary.publishedPosts }}
      </span>
    </div>

    <NuxtLink
      v-if="isSuperAdmin"
      to="/dashboard/approvals"
      class="p-5 bg-(--paper-soft) border rounded-xl flex flex-col gap-1.5 no-underline transition-colors"
      :class="
        summary.pendingApplications > 0
          ? 'border-(--brass) hover:bg-(--paper)'
          : 'border-(--rule) hover:border-(--navy)'
      "
    >
      <span class="font-mono text-[0.64rem] uppercase tracking-[0.16em] font-medium text-(--brass)">
        Pending Approvals
      </span>
      <div class="flex items-baseline justify-between gap-2">
        <span class="font-serif text-3xl tabular-nums text-(--ink)">
          {{ pending ? '—' : summary.pendingApplications }}
        </span>
        <span class="font-mono text-[0.65rem] uppercase tracking-[0.1em] text-(--navy)">
          Review →
        </span>
      </div>
    </NuxtLink>

    <div
      v-else
      class="p-5 bg-(--paper-soft) border border-(--rule) rounded-xl flex flex-col gap-1.5"
    >
      <span class="font-mono text-[0.64rem] uppercase tracking-[0.16em] font-medium text-(--brass)">
        Verified Posts
      </span>
      <span class="font-serif text-3xl tabular-nums text-(--brass)">
        {{ pending ? '—' : summary.verifiedPosts }}
      </span>
    </div>
  </section>
</template>
