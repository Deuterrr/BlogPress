<script setup lang="ts">
/**
 * Authenticated editorial profile view styled after GitHub Settings:
 * borderless identity header, shared Overview metrics grid above a divider rule,
 * and single-row Account Details fields without wrapper boxes.
 */
import type { DashboardSummaryDto } from '~~/shared/types/blog'
import { formatEditorialDate } from '~/utils/editorial'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const router = useRouter()
const { user, isSuperAdmin, logout } = useAuth()
const requestFetch = useRequestFetch()

const { data: summary, pending: summaryPending } = await useAsyncData<DashboardSummaryDto>(
  'profile-dashboard-summary',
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

const userInitials = computed(() => {
  const source = user.value?.displayName?.trim() || user.value?.email?.trim() || 'BP'
  const parts = source.split(/[\s@._-]+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ''}${parts[1]?.[0] ?? ''}`.toUpperCase()
  }
  return source.slice(0, 2).toUpperCase()
})

const categoryLabel = computed(() => {
  const category = user.value?.authorCategory
  if (category === 'mahasiswa') return 'Mahasiswa'
  if (category === 'organisasi') return 'Organisasi'
  if (category === 'dosen') return 'Dosen'
  return isSuperAdmin.value ? 'Editorial Board' : 'Author'
})

async function handleLogout() {
  await logout()
  await router.push('/login')
}
</script>

<template>
  <div v-if="user" class="max-w-5xl flex flex-col gap-8">
    <!-- Identity header without wrapper box or bottom rule -->
    <header class="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
      <div class="flex items-center gap-4 min-w-0">
        <div class="w-16 h-16 rounded-full bg-(--navy) text-(--paper) border border-(--brass)/60 shrink-0 overflow-hidden flex items-center justify-center font-serif text-xl">
          <img
            v-if="user.avatarUrl"
            :src="user.avatarUrl"
            :alt="user.displayName || user.email"
            class="w-full h-full object-cover"
          >
          <span v-else>{{ userInitials }}</span>
        </div>

        <div class="min-w-0 flex flex-col gap-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="px-2 py-0.5 rounded border border-(--brass)/50 bg-(--brass)/15 text-(--brass) font-mono text-[0.62rem] uppercase tracking-[0.12em] font-medium">
              {{ isSuperAdmin ? 'Super Admin' : 'Author' }}
            </span>
            <span
              v-if="user.isVerified"
              class="px-2 py-0.5 rounded border border-(--brass)/60 text-(--brass) font-mono text-[0.62rem] uppercase tracking-[0.1em] font-medium"
            >
              Verified
            </span>
          </div>

          <h1 class="font-serif text-[1.9rem] leading-tight text-(--ink) truncate">
            {{ user.displayName || user.email }}
          </h1>
          <p class="font-mono text-xs text-(--ink-muted) break-all">
            {{ user.email }}
          </p>
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2.5 shrink-0">
        <NuxtLink
          to="/post"
          class="px-4 py-2 rounded-lg border border-(--rule-strong) bg-(--paper) font-sans text-xs font-medium text-(--ink) no-underline hover:border-(--navy) transition-colors"
        >
          {{ isSuperAdmin ? 'All Posts' : 'My Posts' }}
        </NuxtLink>
        <button
          type="button"
          class="px-4 py-2 rounded-lg border border-(--crimson)/35 bg-(--paper) font-sans text-xs font-medium text-(--crimson) hover:bg-(--crimson) hover:text-(--paper) cursor-pointer transition-colors"
          @click="handleLogout"
        >
          Sign out
        </button>
      </div>
    </header>

    <!-- Shared Overview metrics grid placed above Account Details -->
    <DashboardMetricsGrid
      :summary="summary"
      :pending="summaryPending"
      :is-super-admin="isSuperAdmin"
    />

    <!-- Account details separated from board overview by top hairline rule -->
    <section class="pt-8 border-t border-(--rule) flex flex-col">
      <div class="pb-3 border-b border-(--rule-strong) flex items-baseline justify-between gap-2">
        <h2 class="font-serif text-[1.45rem] leading-tight text-(--ink)">
          Account Details
        </h2>
        <span class="font-mono text-[0.64rem] uppercase tracking-[0.14em] font-medium text-(--brass)">
          Read-Only Record
        </span>
      </div>

      <dl class="divide-y divide-(--rule) border-b border-(--rule)">
        <div class="py-4 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-6 items-baseline">
          <dt class="sm:col-span-4 font-mono text-[0.66rem] uppercase tracking-[0.14em] font-medium text-(--brass)">
            Display Name
          </dt>
          <dd class="sm:col-span-8 font-sans text-sm text-(--ink) break-words">
            {{ user.displayName || '—' }}
          </dd>
        </div>

        <div class="py-4 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-6 items-baseline">
          <dt class="sm:col-span-4 font-mono text-[0.66rem] uppercase tracking-[0.14em] font-medium text-(--brass)">
            Email Address
          </dt>
          <dd class="sm:col-span-8 font-mono text-xs text-(--ink) break-all">
            {{ user.email }}
          </dd>
        </div>

        <div class="py-4 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-6 items-baseline">
          <dt class="sm:col-span-4 font-mono text-[0.66rem] uppercase tracking-[0.14em] font-medium text-(--brass)">
            Role &amp; Category
          </dt>
          <dd class="sm:col-span-8 font-sans text-sm text-(--ink)">
            {{ isSuperAdmin ? 'Super Admin' : 'Approved Author' }} · {{ categoryLabel }}
          </dd>
        </div>

        <div class="py-4 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-6 items-baseline">
          <dt class="sm:col-span-4 font-mono text-[0.66rem] uppercase tracking-[0.14em] font-medium text-(--brass)">
            Organization / Study Program
          </dt>
          <dd class="sm:col-span-8 font-sans text-sm text-(--ink) break-words">
            {{ user.organizationName || 'President University' }}
          </dd>
        </div>

        <div class="py-4 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-6 items-baseline">
          <dt class="sm:col-span-4 font-mono text-[0.66rem] uppercase tracking-[0.14em] font-medium text-(--brass)">
            Approval Status
          </dt>
          <dd class="sm:col-span-8 font-mono text-xs uppercase tracking-[0.08em] text-(--ink)">
            {{ user.approvalStatus }}
          </dd>
        </div>

        <div class="py-4 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-6 items-baseline">
          <dt class="sm:col-span-4 font-mono text-[0.66rem] uppercase tracking-[0.14em] font-medium text-(--brass)">
            Verification Status
          </dt>
          <dd class="sm:col-span-8 font-sans text-sm text-(--ink)">
            {{ user.isVerified ? 'Verified Editorial Account' : 'Unverified Account' }}
          </dd>
        </div>

        <div class="py-4 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-6 items-baseline">
          <dt class="sm:col-span-4 font-mono text-[0.66rem] uppercase tracking-[0.14em] font-medium text-(--brass)">
            Member Since
          </dt>
          <dd class="sm:col-span-8 font-mono text-xs text-(--ink)">
            {{ formatEditorialDate(user.createdAt) || '—' }}
          </dd>
        </div>
      </dl>
    </section>
  </div>
</template>
