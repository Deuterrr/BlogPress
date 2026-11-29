<script setup lang="ts">
/**
 * Floating bottom-right overflow menu providing unobtrusive demo/author portal access
 * without cluttering the minimalist public masthead navlinks.
 */
const route = useRoute()
const router = useRouter()
const { loggedIn, user, isSuperAdmin, logout } = useAuth()

const isOpen = ref(false)
const containerRef = ref<HTMLElement | null>(null)

function handleClickOutside(event: MouseEvent) {
  if (!isOpen.value || !containerRef.value) return
  if (!containerRef.value.contains(event.target as Node)) {
    isOpen.value = false
  }
}

function handleEscape(event: KeyboardEvent) {
  if (isOpen.value && event.key === 'Escape') {
    isOpen.value = false
  }
}

async function handleLogout() {
  await logout()
  isOpen.value = false
  await router.push('/')
}

watch(
  () => route.fullPath,
  () => {
    isOpen.value = false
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
  <div ref="containerRef" class="fixed bottom-5 right-5 z-30">
    <!-- Upward overflow popover menu -->
    <div
      v-if="isOpen"
      role="menu"
      aria-label="Portal access menu"
      class="absolute bottom-full right-0 mb-2.5 w-56 bg-(--paper-elevated) border border-(--rule-strong) rounded-xl shadow-[0_16px_40px_-12px_rgba(27,50,75,0.28)] overflow-hidden"
    >
      <template v-if="!loggedIn">
        <div class="px-3.5 py-2.5 border-b border-(--rule) bg-(--paper)">
          <span class="font-mono text-[0.62rem] uppercase tracking-[0.14em] text-(--ink-faint)">
            Editorial Access
          </span>
        </div>
        <div class="p-1.5 flex flex-col gap-0.5">
          <NuxtLink
            to="/login"
            role="menuitem"
            class="px-3 py-2 rounded-lg font-sans text-xs font-medium text-(--ink) hover:bg-(--paper-soft) hover:text-(--navy) no-underline transition-colors flex items-center justify-between"
            @click="isOpen = false"
          >
            <span>Sign in</span>
            <span class="font-mono text-[0.65rem] text-(--ink-faint)">/login</span>
          </NuxtLink>
          <NuxtLink
            to="/register"
            role="menuitem"
            class="px-3 py-2 rounded-lg font-sans text-xs font-medium text-(--ink) hover:bg-(--paper-soft) hover:text-(--navy) no-underline transition-colors flex items-center justify-between"
            @click="isOpen = false"
          >
            <span>Apply as Author</span>
            <span class="font-mono text-[0.65rem] text-(--ink-faint)">→</span>
          </NuxtLink>
          <NuxtLink
            to="/submit"
            role="menuitem"
            class="px-3 py-2 rounded-lg font-sans text-xs font-medium text-(--ink-muted) hover:bg-(--paper-soft) hover:text-(--navy) no-underline transition-colors flex items-center justify-between"
            @click="isOpen = false"
          >
            <span>Submit as Viewer</span>
            <span class="font-mono text-[0.65rem] text-(--ink-faint)">→</span>
          </NuxtLink>
        </div>
      </template>

      <template v-else-if="user">
        <div class="px-3.5 py-2.5 border-b border-(--rule) bg-(--paper) flex flex-col gap-0.5">
          <span class="font-sans text-xs font-medium text-(--ink) truncate">
            {{ user.displayName || user.email }}
          </span>
          <span class="font-mono text-[0.6rem] uppercase tracking-[0.12em] text-(--navy)">
            {{ isSuperAdmin ? 'Super Admin' : 'Author' }}
          </span>
        </div>
        <div class="p-1.5 flex flex-col gap-0.5">
          <NuxtLink
            to="/dashboard"
            role="menuitem"
            class="px-3 py-2 rounded-lg font-sans text-xs font-medium text-(--ink) hover:bg-(--paper-soft) hover:text-(--navy) no-underline transition-colors"
            @click="isOpen = false"
          >
            Open Dashboard
          </NuxtLink>
          <NuxtLink
            to="/post"
            role="menuitem"
            class="px-3 py-2 rounded-lg font-sans text-xs font-medium text-(--ink-muted) hover:bg-(--paper-soft) hover:text-(--navy) no-underline transition-colors"
            @click="isOpen = false"
          >
            Manage Posts
          </NuxtLink>
          <button
            type="button"
            role="menuitem"
            class="w-full text-left px-3 py-2 rounded-lg font-sans text-xs font-medium text-(--crimson) hover:bg-(--crimson)/5 cursor-pointer transition-colors"
            @click="handleLogout"
          >
            Sign out
          </button>
        </div>
      </template>
    </div>

    <!-- Floating corner pill trigger -->
    <button
      type="button"
      :aria-expanded="isOpen"
      aria-haspopup="menu"
      aria-label="Open editorial access menu"
      class="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-(--paper-elevated)/95 backdrop-blur-md border border-(--rule-strong) shadow-[0_8px_24px_-8px_rgba(27,50,75,0.22)] hover:border-(--navy) text-(--ink) cursor-pointer transition-colors"
      @click.stop="isOpen = !isOpen"
    >
      <span
        class="w-1.5 h-1.5 rounded-full shrink-0"
        :class="loggedIn ? 'bg-emerald-600' : 'bg-(--brass)'"
        aria-hidden="true"
      />
      <span class="font-mono text-[0.68rem] uppercase tracking-[0.12em]">
        {{ loggedIn ? 'Studio' : 'Portal' }}
      </span>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="13"
        height="13"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="1" />
        <circle cx="19" cy="12" r="1" />
        <circle cx="5" cy="12" r="1" />
      </svg>
    </button>
  </div>
</template>
