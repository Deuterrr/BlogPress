<script setup lang="ts">
/**
 * Super Admin author registration review queue rendered as transparent list rows.
 * Approving an application automatically grants verified author status.
 */
import type { ApprovalStatus, AuthorApplicationDto } from '~~/shared/types/blog'
import { formatEditorialDate } from '~/utils/editorial'

definePageMeta({
  layout: 'dashboard',
  middleware: ['auth', 'super-admin'],
})

const requestFetch = useRequestFetch()

const statusFilter = ref<'all' | ApprovalStatus>('pending')
const busyId = ref<string | null>(null)
const actionError = ref<string | null>(null)
const actionSuccess = ref<string | null>(null)

const {
  data: applications,
  pending,
  refresh,
} = await useAsyncData<AuthorApplicationDto[]>(
  'admin-applications',
  () =>
    requestFetch<AuthorApplicationDto[]>('/api/admin/applications', {
      query: { status: statusFilter.value },
    }),
  {
    default: () => [],
    watch: [statusFilter],
  },
)

async function reviewApplication(app: AuthorApplicationDto, action: 'approve' | 'reject') {
  actionError.value = null
  actionSuccess.value = null
  busyId.value = app.id

  try {
    await $fetch(`/api/admin/applications/${app.id}`, {
      method: 'PATCH',
      body: { action },
    })
    actionSuccess.value =
      action === 'approve'
        ? `${app.displayName || app.email} is now an approved, verified Author.`
        : `Application for ${app.displayName || app.email} was rejected.`
    await refresh()
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string }
    actionError.value =
      fetchErr.data?.statusMessage || fetchErr.statusMessage || 'Failed to review application.'
  } finally {
    busyId.value = null
  }
}
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex flex-col gap-1">
      <span class="font-mono text-[0.64rem] uppercase tracking-[0.18em] font-medium text-(--brass)">
        Administration
      </span>
      <h1 class="font-serif text-[2rem] leading-tight text-(--ink)">
        Author Approvals
      </h1>
      <p class="font-sans text-sm text-(--ink-muted)">
        Review President University applicants. Approved authors receive Verified status immediately.
      </p>
    </div>

    <div class="p-3 bg-(--paper-soft) border border-(--rule) rounded-xl flex flex-wrap items-center gap-1.5 w-fit max-w-full">
      <button
        v-for="tab in (['pending', 'approved', 'rejected', 'all'] as const)"
        :key="tab"
        type="button"
        class="px-3.5 py-1.5 rounded-md font-mono text-[0.68rem] uppercase tracking-[0.08em] cursor-pointer transition-colors"
        :class="
          statusFilter === tab
            ? 'bg-(--navy) text-(--paper)'
            : 'bg-(--paper) text-(--ink-muted) hover:text-(--ink)'
        "
        @click="statusFilter = tab"
      >
        {{ tab }}
      </button>
    </div>

    <div
      v-if="actionError"
      role="alert"
      class="px-4 py-3 rounded-xl border border-(--crimson)/30 bg-(--crimson)/10 text-(--crimson) font-sans text-xs sm:text-sm"
    >
      {{ actionError }}
    </div>

    <div
      v-if="actionSuccess"
      role="status"
      class="px-4 py-3 rounded-xl border border-(--brass)/60 bg-(--brass-soft)/45 text-(--ink) font-sans text-xs sm:text-sm"
    >
      {{ actionSuccess }}
    </div>

    <!-- Transparent editorial list rows -->
    <section class="flex flex-col">
      <div v-if="pending" class="py-8 text-sm text-(--ink-muted)">
        Loading applications...
      </div>

      <div v-else-if="applications.length === 0" class="py-12 border-y border-(--rule) text-center font-sans text-sm text-(--ink-muted)">
        No {{ statusFilter === 'all' ? '' : statusFilter }} author applications found.
      </div>

      <ul v-else class="border-t border-(--rule-strong) border-b border-(--rule) divide-y divide-(--rule)">
        <li
          v-for="app in applications"
          :key="app.id"
          class="py-5 flex flex-col lg:flex-row lg:items-start justify-between gap-5"
        >
          <div class="flex-1 flex flex-col gap-2 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span
                class="px-2 py-0.5 rounded font-mono text-[0.62rem] uppercase tracking-[0.08em]"
                :class="
                  app.approvalStatus === 'approved'
                    ? 'bg-(--brass)/15 text-(--brass) border border-(--brass)/50 font-medium'
                    : app.approvalStatus === 'rejected'
                      ? 'bg-(--crimson)/10 text-(--crimson) border border-(--crimson)/30'
                      : 'border border-(--brass)/60 text-(--brass) font-medium'
                "
              >
                {{ app.approvalStatus }}
              </span>

              <span
                v-if="app.authorCategory"
                class="font-mono text-[0.62rem] uppercase tracking-[0.1em] font-medium text-(--brass)"
              >
                {{ app.authorCategory }}
              </span>

              <span class="font-mono text-[0.65rem] text-(--ink-faint)">
                · Applied {{ formatEditorialDate(app.createdAt) }}
              </span>
            </div>

            <div class="min-w-0">
              <h2 class="font-serif text-xl text-(--ink) break-words">
                {{ app.displayName || app.email }}
              </h2>
              <p class="font-mono text-xs text-(--ink-muted) break-all">
                {{ app.email }}
                <span v-if="app.organizationName"> · {{ app.organizationName }}</span>
              </p>
            </div>

            <p
              v-if="app.applicationReason"
              class="pl-3.5 border-l-2 border-(--brass)/60 font-sans text-xs sm:text-sm leading-relaxed text-(--ink-muted) break-words"
            >
              {{ app.applicationReason }}
            </p>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <button
              v-if="app.approvalStatus !== 'approved'"
              type="button"
              :disabled="busyId === app.id"
              class="px-4 py-2 rounded-lg bg-(--navy) text-(--paper) font-sans text-xs font-medium cursor-pointer hover:bg-(--ink) transition-colors disabled:opacity-50"
              @click="reviewApplication(app, 'approve')"
            >
              {{ busyId === app.id ? 'Updating...' : 'Approve' }}
            </button>

            <button
              v-if="app.approvalStatus !== 'rejected'"
              type="button"
              :disabled="busyId === app.id"
              class="px-4 py-2 rounded-lg border border-(--crimson)/30 bg-(--paper) text-(--crimson) font-sans text-xs font-medium cursor-pointer hover:bg-(--crimson) hover:text-(--paper) transition-colors disabled:opacity-50"
              @click="reviewApplication(app, 'reject')"
            >
              {{ busyId === app.id ? 'Updating...' : 'Reject' }}
            </button>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>
