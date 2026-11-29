<script setup lang="ts">
/**
 * Super Admin author registration review queue.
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
    <div>
      <h1 class="font-serif text-[2rem] leading-tight text-(--ink)">
        Author Approvals
      </h1>
      <p class="mt-1 font-sans text-sm text-(--ink-muted)">
        Review President University applicants. Approved authors receive Verified status immediately.
      </p>
    </div>

    <div class="p-3 bg-(--paper-elevated) border border-(--rule) rounded-xl flex flex-wrap items-center gap-1.5 w-fit">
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

    <div class="bg-(--paper-elevated) border border-(--rule) rounded-xl overflow-hidden">
      <div v-if="pending" class="p-8 text-sm text-(--ink-muted)">
        Loading applications...
      </div>

      <div v-else-if="applications.length === 0" class="p-10 text-center font-sans text-sm text-(--ink-muted)">
        No {{ statusFilter === 'all' ? '' : statusFilter }} author applications found.
      </div>

      <div v-else class="divide-y divide-(--rule)">
        <article
          v-for="app in applications"
          :key="app.id"
          class="p-5 sm:p-6 flex flex-col lg:flex-row lg:items-start justify-between gap-5"
        >
          <div class="flex-1 flex flex-col gap-2">
            <div class="flex flex-wrap items-center gap-2">
              <span
                class="px-2 py-0.5 rounded font-mono text-[0.62rem] uppercase tracking-[0.08em]"
                :class="
                  app.approvalStatus === 'approved'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-600/30'
                    : app.approvalStatus === 'rejected'
                      ? 'bg-(--crimson)/10 text-(--crimson) border border-(--crimson)/30'
                      : 'bg-amber-50 text-amber-800 border border-amber-500/40'
                "
              >
                {{ app.approvalStatus }}
              </span>

              <span
                v-if="app.authorCategory"
                class="px-2 py-0.5 rounded border border-(--rule) font-mono text-[0.62rem] uppercase tracking-[0.08em] text-(--ink-muted)"
              >
                {{ app.authorCategory }}
              </span>

              <span class="font-mono text-[0.65rem] text-(--ink-faint)">
                Applied {{ formatEditorialDate(app.createdAt) }}
              </span>
            </div>

            <div>
              <h2 class="font-serif text-xl text-(--ink)">
                {{ app.displayName || app.email }}
              </h2>
              <p class="font-mono text-xs text-(--ink-muted)">
                {{ app.email }}
                <span v-if="app.organizationName"> · {{ app.organizationName }}</span>
              </p>
            </div>

            <div
              v-if="app.applicationReason"
              class="p-3.5 rounded-lg bg-(--paper) border border-(--rule) font-sans text-xs sm:text-sm leading-relaxed text-(--ink-muted)"
            >
              {{ app.applicationReason }}
            </div>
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
              class="px-4 py-2 rounded-lg border border-(--crimson)/30 text-(--crimson) font-sans text-xs font-medium cursor-pointer hover:bg-(--crimson) hover:text-white transition-colors disabled:opacity-50"
              @click="reviewApplication(app, 'reject')"
            >
              {{ busyId === app.id ? 'Updating...' : 'Reject' }}
            </button>
          </div>
        </article>
      </div>
    </div>
  </div>
</template>
