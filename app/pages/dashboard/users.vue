<script setup lang="ts">
/**
 * Super Admin user directory listing all registered Super Admin and Author accounts.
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
    <div>
      <h1 class="font-serif text-[2rem] leading-tight text-(--ink)">
        Users Directory
      </h1>
      <p class="mt-1 font-sans text-sm text-(--ink-muted)">
        All Super Admin and Author accounts registered in BlogPress.
      </p>
    </div>

    <div class="bg-(--paper-elevated) border border-(--rule) rounded-xl overflow-hidden">
      <div v-if="pending" class="p-8 text-sm text-(--ink-muted)">
        Loading users...
      </div>

      <div v-else-if="users.length === 0" class="p-10 text-center font-sans text-sm text-(--ink-muted)">
        No users found.
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="border-b border-(--rule) bg-(--paper) font-mono text-[0.64rem] uppercase tracking-[0.12em] text-(--ink-faint)">
              <th class="py-3.5 px-5 font-medium">
                User
              </th>
              <th class="py-3.5 px-4 font-medium">
                Role
              </th>
              <th class="py-3.5 px-4 font-medium">
                Organization
              </th>
              <th class="py-3.5 px-4 font-medium">
                Status
              </th>
              <th class="py-3.5 px-5 font-medium">
                Joined
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-(--rule) font-sans text-sm">
            <tr
              v-for="account in users"
              :key="account.id"
              class="hover:bg-(--paper)/50 transition-colors"
            >
              <td class="py-3.5 px-5">
                <div class="font-medium text-(--ink)">
                  {{ account.displayName || '—' }}
                </div>
                <div class="font-mono text-xs text-(--ink-faint)">
                  {{ account.email }}
                </div>
              </td>
              <td class="py-3.5 px-4">
                <span
                  class="px-2 py-0.5 rounded font-mono text-[0.62rem] uppercase tracking-[0.08em]"
                  :class="
                    account.role === 'super_admin'
                      ? 'bg-(--navy) text-(--paper)'
                      : 'bg-(--paper-soft) text-(--ink-muted)'
                  "
                >
                  {{ account.role === 'super_admin' ? 'Super Admin' : account.authorCategory || 'Author' }}
                </span>
              </td>
              <td class="py-3.5 px-4 text-xs text-(--ink-muted)">
                {{ account.organizationName || '—' }}
              </td>
              <td class="py-3.5 px-4">
                <div class="flex flex-wrap items-center gap-1.5">
                  <span
                    class="px-2 py-0.5 rounded font-mono text-[0.62rem] uppercase tracking-[0.08em]"
                    :class="
                      account.approvalStatus === 'approved'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-600/30'
                        : account.approvalStatus === 'rejected'
                          ? 'bg-(--crimson)/10 text-(--crimson)'
                          : 'bg-amber-50 text-amber-800'
                    "
                  >
                    {{ account.approvalStatus }}
                  </span>
                  <span
                    v-if="account.isVerified"
                    class="px-2 py-0.5 rounded border border-emerald-600/30 font-mono text-[0.62rem] uppercase tracking-[0.08em] text-emerald-800"
                  >
                    Verified
                  </span>
                </div>
              </td>
              <td class="py-3.5 px-5 font-mono text-xs text-(--ink-faint) whitespace-nowrap">
                {{ formatEditorialDate(account.createdAt) }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
