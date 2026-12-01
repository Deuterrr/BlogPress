<script setup lang="ts">
/**
 * Super Admin user directory rendered as backgroundless editorial list rows
 * listing all registered Super Admin and Author accounts.
 */
import type { AuthorApplicationDto } from '~~/shared/types/blog'
import { formatEditorialDate } from '~/utils/editorial'

definePageMeta({
  layout: 'dashboard',
  middleware: ['auth', 'super-admin'],
})

const requestFetch = useRequestFetch()

const { data: users, pending } = await useAsyncData<AuthorApplicationDto[]>(
  'admin-users-directory',
  () => requestFetch<AuthorApplicationDto[]>('/api/admin/users'),
  { default: () => [] },
)
</script>

<template>
  <div class="flex flex-col gap-6">
    <div class="flex flex-col gap-1">
      <span class="font-mono text-[0.64rem] uppercase tracking-[0.18em] font-medium text-(--brass)">
        Administration
      </span>
      <h1 class="font-serif text-[2rem] leading-tight text-(--ink)">
        Users Directory
      </h1>
      <p class="font-sans text-sm text-(--ink-muted)">
        All Super Admin and Author accounts registered in BlogPress.
      </p>
    </div>

    <!-- Transparent editorial list rows -->
    <section class="flex flex-col">
      <div v-if="pending" class="py-8 text-sm text-(--ink-muted)">
        Loading users...
      </div>

      <div v-else-if="users.length === 0" class="py-12 border-y border-(--rule) text-center font-sans text-sm text-(--ink-muted)">
        No users found.
      </div>

      <ul v-else class="border-t border-(--rule-strong) border-b border-(--rule) divide-y divide-(--rule) min-w-0">
        <li
          v-for="account in users"
          :key="account.id"
          class="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 min-w-0"
        >
          <div class="flex-1 min-w-0 flex flex-col gap-1">
            <div class="flex flex-wrap items-center gap-2 min-w-0">
              <span class="font-serif text-[1.2rem] leading-snug text-(--ink) break-words">
                {{ account.displayName || '—' }}
              </span>
              <span
                class="px-2 py-0.5 rounded font-mono text-[0.6rem] uppercase tracking-[0.1em]"
                :class="
                  account.role === 'super_admin'
                    ? 'bg-(--brass)/15 text-(--brass) border border-(--brass)/50 font-medium'
                    : 'border border-(--rule-strong) text-(--ink-muted)'
                "
              >
                {{ account.role === 'super_admin' ? 'Super Admin' : account.authorCategory || 'Author' }}
              </span>
            </div>

            <div class="flex flex-wrap items-center gap-x-2.5 gap-y-1 font-mono text-[0.68rem] text-(--ink-faint) min-w-0">
              <span class="text-(--ink-muted) break-all">{{ account.email }}</span>
              <span v-if="account.organizationName" class="break-words">· {{ account.organizationName }}</span>
              <span>· Joined {{ formatEditorialDate(account.createdAt) }}</span>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <span
              class="px-2 py-0.5 rounded font-mono text-[0.62rem] uppercase tracking-[0.08em]"
              :class="
                account.approvalStatus === 'approved'
                  ? 'border border-(--brass)/60 text-(--brass) font-medium'
                  : account.approvalStatus === 'rejected'
                    ? 'bg-(--crimson)/10 text-(--crimson) border border-(--crimson)/30'
                    : 'border border-(--rule-strong) text-(--ink-muted)'
              "
            >
              {{ account.approvalStatus }}
            </span>
            <span
              v-if="account.isVerified"
              class="px-2 py-0.5 rounded bg-(--brass)/15 border border-(--brass)/50 font-mono text-[0.62rem] uppercase tracking-[0.08em] font-medium text-(--brass)"
            >
              Verified
            </span>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>
