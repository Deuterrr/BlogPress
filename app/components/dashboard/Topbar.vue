<script setup lang="ts">
/**
 * Transparent top navigation bar for the BlogPress dashboard workspace.
 * Houses mobile drawer trigger, current view title, Public Site text link,
 * and the right-aligned Profile dropdown (Profile and Log out).
 */
const emit = defineEmits<{
  toggleSidebar: []
}>()

const route = useRoute()
const router = useRouter()
const { user, isSuperAdmin, logout } = useAuth()

const menuOpen = ref(false)
const menuRef = ref<HTMLElement | null>(null)

const pageTitle = computed(() => {
  if (route.path === '/dashboard') return 'Overview'
  if (route.path === '/post') return isSuperAdmin.value ? 'All Posts' : 'My Posts'
  if (route.path.startsWith('/post/') && route.path.endsWith('/edit')) return 'Edit Post'
  if (route.path === '/create-post') return 'Create Post'
  if (route.path === '/profile') return 'Profile'
  if (route.path === '/dashboard/approvals') return 'Author Approvals'
  if (route.path === '/dashboard/users') return 'Users'
  return 'Dashboard'
})

const userInitials = computed(() => {
  const source = user.value?.displayName?.trim() || user.value?.email?.trim() || 'BP'
  const parts = source.split(/[\s@._-]+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[0]?.[0] ?? ''}${parts[1]?.[0] ?? ''}`.toUpperCase()
  }
  return source.slice(0, 2).toUpperCase()
})

function handleClickOutside(event: MouseEvent) {
  if (!menuOpen.value || !menuRef.value) return
  if (!menuRef.value.contains(event.target as Node)) {
    menuOpen.value = false
  }
}

function handleEscape(event: KeyboardEvent) {
  if (menuOpen.value && event.key === 'Escape') {
    menuOpen.value = false
  }
}

async function handleLogout() {
  menuOpen.value = false
  await logout()
  await router.push('/login')
}

watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
  },
)

onMounted(() => {
  window.addEventListener('click', handleClickOutside)
  window.addEventListener('keydown', handleEscape)
})

onBeforeUnmount(() => {
  window.removeEventListener('click', handleClickOutside)
  window.removeEventListener('keydown', handleEscape)
})
</script>

<template>
  <header class="relative z-30 h-16 shrink-0 border-b border-(--rule) bg-transparent px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
    <div class="flex items-center gap-3 min-w-0">
      <button
        type="button"
        aria-label="Open navigation menu"
        class="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-(--rule-strong) text-(--ink) hover:border-(--navy) cursor-pointer shrink-0 transition-colors"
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
        <span class="hidden sm:inline-block font-mono text-[0.65rem] uppercase tracking-[0.16em] font-medium text-(--brass)">
          Studio
        </span>
        <span class="hidden sm:inline-block text-(--rule-strong)" aria-hidden="true">/</span>
        <h2 class="font-sans text-sm sm:text-base font-semibold text-(--ink) truncate">
          {{ pageTitle }}
        </h2>
      </div>
    </div>

    <div class="flex items-center gap-4 sm:gap-5 shrink-0">
      <NuxtLink
        to="/"
        class="editorial-link font-mono text-[0.7rem] uppercase tracking-[0.12em] text-(--ink-muted) hover:text-(--navy) no-underline transition-colors"
      >
        Public Site ↗
      </NuxtLink>

      <span class="h-4 w-px bg-(--rule-strong)" aria-hidden="true" />

      <!-- Profile dropdown anchored on the far right -->
      <div v-if="user" ref="menuRef" class="relative">
        <button
          type="button"
          aria-haspopup="menu"
          :aria-expanded="menuOpen"
          class="inline-flex items-center gap-2.5 py-1.5 pl-1.5 pr-2 rounded-lg text-left hover:bg-(--paper-soft)/70 cursor-pointer transition-colors"
          @click.stop="menuOpen = !menuOpen"
        >
          <span class="w-8 h-8 rounded-full bg-(--navy) text-(--paper) overflow-hidden flex items-center justify-center font-serif text-xs shrink-0">
            <img
              v-if="user.avatarUrl"
              :src="user.avatarUrl"
              :alt="user.displayName || user.email"
              class="w-full h-full object-cover"
            >
            <span v-else>{{ userInitials }}</span>
          </span>

          <span class="hidden sm:flex flex-col min-w-0">
            <span class="font-sans text-xs font-medium text-(--ink) max-w-[140px] truncate leading-tight">
              {{ user.displayName || user.email }}
            </span>
            <span class="font-mono text-[0.58rem] uppercase tracking-[0.12em] font-medium text-(--brass) leading-tight mt-0.5">
              {{ isSuperAdmin ? 'Super Admin' : 'Author' }}
            </span>
          </span>

          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
            class="text-(--ink-muted) transition-transform duration-150"
            :class="menuOpen ? 'rotate-180' : ''"
          >
            <path d="m6 9 6 6 6-6" />
          </svg>
        </button>

        <div
          v-if="menuOpen"
          role="menu"
          aria-label="Account menu"
          class="absolute right-0 mt-2 w-56 rounded-xl bg-(--paper-soft) border border-(--rule-strong) shadow-[0_14px_32px_-12px_rgba(27,50,75,0.22)] overflow-hidden"
        >
          <div class="px-3.5 py-2.5 border-b border-(--rule) flex flex-col gap-0.5">
            <span class="font-sans text-xs font-medium text-(--ink) truncate">
              {{ user.displayName || user.email }}
            </span>
            <span class="font-mono text-[0.62rem] text-(--ink-faint) truncate">
              {{ user.email }}
            </span>
            <span class="mt-0.5 font-mono text-[0.58rem] uppercase tracking-[0.14em] font-medium text-(--brass)">
              {{ isSuperAdmin ? 'Super Admin' : 'Author' }}
            </span>
          </div>

          <div class="p-1.5 flex flex-col gap-0.5">
            <NuxtLink
              to="/profile"
              role="menuitem"
              class="px-3 py-2 rounded-lg font-sans text-xs font-medium text-(--ink) hover:bg-(--paper) hover:text-(--navy) no-underline transition-colors"
              @click="menuOpen = false"
            >
              Profile
            </NuxtLink>
            <button
              type="button"
              role="menuitem"
              class="w-full text-left px-3 py-2 rounded-lg font-sans text-xs font-medium text-(--crimson) hover:bg-(--crimson)/10 cursor-pointer transition-colors"
              @click="handleLogout"
            >
              Log out
            </button>
          </div>
        </div>
      </div>
    </div>
  </header>
</template>
