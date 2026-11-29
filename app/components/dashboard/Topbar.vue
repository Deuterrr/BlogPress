<script setup lang="ts">
/**
 * Dedicated top navigation bar for the BlogPress dashboard workspace.
 * Displays mobile drawer trigger, current view title, Create Post shortcut, and session actions.
 */
const emit = defineEmits<{
  toggleSidebar: []
}>()

const route = useRoute()
const router = useRouter()
const { user, isSuperAdmin, logout } = useAuth()

const pageTitle = computed(() => {
  if (route.path === '/dashboard') return 'Overview'
  if (route.path === '/post') return isSuperAdmin.value ? 'All Posts' : 'My Posts'
  if (route.path.startsWith('/post/') && route.path.endsWith('/edit')) return 'Edit Post'
  if (route.path === '/create-post') return 'Create Post'
  if (route.path === '/dashboard/approvals') return 'Author Approvals'
  if (route.path === '/dashboard/users') return 'Users'
  return 'Dashboard'
})

async function handleLogout() {
  await logout()
  await router.push('/login')
}
</script>

<template>
  <header class="sticky top-0 z-30 h-16 border-b border-(--rule) bg-(--paper-elevated)/95 backdrop-blur-sm px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
    <div class="flex items-center gap-3 min-w-0">
      <button
        type="button"
        aria-label="Open navigation menu"
        class="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-(--rule-strong) text-(--ink) hover:bg-(--paper-soft) cursor-pointer shrink-0"
        @click="emit('toggleSidebar')"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.8"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <line x1="4" x2="20" y1="7" y2="7" />
          <line x1="4" x2="20" y1="12" y2="12" />
          <line x1="4" x2="20" y1="17" y2="17" />
        </svg>
      </button>

      <div class="flex items-center gap-2.5 min-w-0">
        <span class="hidden sm:inline-block font-mono text-[0.65rem] uppercase tracking-[0.14em] text-(--ink-faint)">
          Studio
        </span>
        <span class="hidden sm:inline-block text-(--rule-strong)" aria-hidden="true">/</span>
        <h2 class="font-sans text-sm sm:text-base font-semibold text-(--ink) truncate">
          {{ pageTitle }}
        </h2>
      </div>
    </div>

    <div class="flex items-center gap-2.5 sm:gap-3 shrink-0">
      <NuxtLink
        to="/create-post"
        class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-(--ink) text-(--paper-elevated) font-sans text-xs font-medium no-underline hover:bg-(--navy) transition-colors"
      >
        <span aria-hidden="true">+</span>
        <span>Create Post</span>
      </NuxtLink>

      <div
        v-if="user"
        class="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg border border-(--rule) bg-(--paper)"
      >
        <span class="font-sans text-xs font-medium text-(--ink) max-w-[140px] truncate">
          {{ user.displayName || user.email }}
        </span>
        <span class="px-1.5 py-0.5 rounded bg-(--paper-soft) font-mono text-[0.6rem] uppercase tracking-[0.08em] text-(--navy)">
          {{ isSuperAdmin ? 'Super Admin' : 'Author' }}
        </span>
      </div>

      <button
        type="button"
        class="px-3 py-2 rounded-lg border border-(--rule-strong) font-mono text-[0.68rem] uppercase tracking-[0.1em] text-(--ink-muted) hover:border-(--crimson) hover:text-(--crimson) cursor-pointer transition-colors"
        @click="handleLogout"
      >
        Sign out
      </button>
    </div>
  </header>
</template>
