<script setup lang="ts">
/**
 * Role-aware dashboard sidebar navigation with desktop rail and mobile drawer.
 * Displays workspace routes for all approved authors and admin links for Super Admins.
 */
const props = defineProps<{
  open: boolean
}>()

const emit = defineEmits<{
  close: []
}>()

const route = useRoute()
const { isSuperAdmin } = useAuth()

const workspaceItems = computed(() => [
  { label: 'Overview', to: '/dashboard', exact: true },
  { label: isSuperAdmin.value ? 'All Posts' : 'My Posts', to: '/post', exact: false },
  { label: 'Create Post', to: '/create-post', exact: true },
])

const adminItems = [
  { label: 'Author Approvals', to: '/dashboard/approvals', exact: false },
  { label: 'Users', to: '/dashboard/users', exact: false },
]

function isActive(to: string, exact: boolean): boolean {
  if (exact) return route.path === to
  return route.path === to || route.path.startsWith(`${to}/`)
}

watch(
  () => route.fullPath,
  () => {
    emit('close')
  },
)

function handleEscape(event: KeyboardEvent) {
  if (props.open && event.key === 'Escape') {
    emit('close')
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleEscape)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleEscape)
})
</script>

<template>
  <!-- Desktop static left rail -->
  <aside
    aria-label="Dashboard navigation"
    class="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:justify-between border-r border-(--rule) bg-(--paper-elevated)"
  >
    <div class="flex flex-col">
      <div class="h-16 px-6 border-b border-(--rule) flex items-center">
        <NuxtLink
          to="/dashboard"
          class="inline-flex flex-col gap-0.5 no-underline group"
        >
          <span class="font-serif text-[1.45rem] leading-none tracking-[-0.02em] text-(--ink) group-hover:text-(--navy) transition-colors">
            Blogpress
          </span>
          <span class="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-(--ink-faint)">
            Editorial Studio
          </span>
        </NuxtLink>
      </div>

      <nav class="p-4 flex flex-col gap-6">
        <div class="flex flex-col gap-1">
          <span class="px-3 pb-1.5 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-(--ink-faint)">
            Workspace
          </span>
          <NuxtLink
            v-for="item in workspaceItems"
            :key="item.to"
            :to="item.to"
            class="px-3 py-2.5 rounded-lg font-sans text-sm font-medium no-underline transition-colors flex items-center justify-between"
            :class="
              isActive(item.to, item.exact)
                ? 'bg-(--navy) text-(--paper)'
                : 'text-(--ink-muted) hover:bg-(--paper-soft) hover:text-(--ink)'
            "
          >
            <span>{{ item.label }}</span>
            <span
              v-if="isActive(item.to, item.exact)"
              class="w-1.5 h-1.5 rounded-full bg-(--brass)"
              aria-hidden="true"
            />
          </NuxtLink>
        </div>

        <div v-if="isSuperAdmin" class="flex flex-col gap-1">
          <span class="px-3 pb-1.5 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-(--ink-faint)">
            Administration
          </span>
          <NuxtLink
            v-for="item in adminItems"
            :key="item.to"
            :to="item.to"
            class="px-3 py-2.5 rounded-lg font-sans text-sm font-medium no-underline transition-colors flex items-center justify-between"
            :class="
              isActive(item.to, item.exact)
                ? 'bg-(--navy) text-(--paper)'
                : 'text-(--ink-muted) hover:bg-(--paper-soft) hover:text-(--ink)'
            "
          >
            <span>{{ item.label }}</span>
            <span
              v-if="isActive(item.to, item.exact)"
              class="w-1.5 h-1.5 rounded-full bg-(--brass)"
              aria-hidden="true"
            />
          </NuxtLink>
        </div>
      </nav>
    </div>

    <div class="p-4 border-t border-(--rule) flex flex-col gap-1">
      <NuxtLink
        to="/profile"
        class="px-3 py-2 rounded-lg font-sans text-xs font-medium text-(--ink-muted) hover:bg-(--paper-soft) hover:text-(--ink) no-underline transition-colors"
      >
        Profile Settings
      </NuxtLink>
      <NuxtLink
        to="/"
        class="px-3 py-2 rounded-lg font-mono text-[0.68rem] uppercase tracking-[0.1em] text-(--ink-faint) hover:bg-(--paper-soft) hover:text-(--navy) no-underline transition-colors flex items-center justify-between"
      >
        <span>Public Site</span>
        <span aria-hidden="true">↗</span>
      </NuxtLink>
    </div>
  </aside>

  <!-- Mobile slide-over drawer -->
  <Teleport to="body">
    <div
      v-if="open"
      class="fixed inset-0 z-50 lg:hidden flex"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile dashboard navigation"
    >
      <div
        class="fixed inset-0 bg-(--navy)/45 backdrop-blur-[2px]"
        aria-hidden="true"
        @click="emit('close')"
      />

      <aside class="relative z-10 w-72 max-w-[85vw] h-full bg-(--paper-elevated) border-r border-(--rule) flex flex-col justify-between shadow-xl">
        <div class="flex flex-col overflow-y-auto">
          <div class="h-16 px-5 border-b border-(--rule) flex items-center justify-between">
            <NuxtLink
              to="/dashboard"
              class="inline-flex flex-col gap-0.5 no-underline"
              @click="emit('close')"
            >
              <span class="font-serif text-[1.4rem] leading-none text-(--ink)">
                Blogpress
              </span>
              <span class="font-mono text-[0.58rem] uppercase tracking-[0.2em] text-(--ink-faint)">
                Editorial Studio
              </span>
            </NuxtLink>
            <button
              type="button"
              aria-label="Close sidebar"
              class="inline-flex items-center justify-center w-9 h-9 rounded-lg text-(--ink-muted) hover:bg-(--paper-soft) hover:text-(--ink) cursor-pointer"
              @click="emit('close')"
            >
              ✕
            </button>
          </div>

          <nav class="p-4 flex flex-col gap-6">
            <div class="flex flex-col gap-1">
              <span class="px-3 pb-1.5 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-(--ink-faint)">
                Workspace
              </span>
              <NuxtLink
                v-for="item in workspaceItems"
                :key="item.to"
                :to="item.to"
                class="px-3 py-2.5 rounded-lg font-sans text-sm font-medium no-underline transition-colors"
                :class="
                  isActive(item.to, item.exact)
                    ? 'bg-(--navy) text-(--paper)'
                    : 'text-(--ink-muted) hover:bg-(--paper-soft) hover:text-(--ink)'
                "
                @click="emit('close')"
              >
                {{ item.label }}
              </NuxtLink>
            </div>

            <div v-if="isSuperAdmin" class="flex flex-col gap-1">
              <span class="px-3 pb-1.5 font-mono text-[0.62rem] uppercase tracking-[0.16em] text-(--ink-faint)">
                Administration
              </span>
              <NuxtLink
                v-for="item in adminItems"
                :key="item.to"
                :to="item.to"
                class="px-3 py-2.5 rounded-lg font-sans text-sm font-medium no-underline transition-colors"
                :class="
                  isActive(item.to, item.exact)
                    ? 'bg-(--navy) text-(--paper)'
                    : 'text-(--ink-muted) hover:bg-(--paper-soft) hover:text-(--ink)'
                "
                @click="emit('close')"
              >
                {{ item.label }}
              </NuxtLink>
            </div>
          </nav>
        </div>

        <div class="p-4 border-t border-(--rule) flex flex-col gap-1">
          <NuxtLink
            to="/profile"
            class="px-3 py-2 rounded-lg font-sans text-xs font-medium text-(--ink-muted) hover:bg-(--paper-soft) no-underline"
            @click="emit('close')"
          >
            Profile Settings
          </NuxtLink>
          <NuxtLink
            to="/"
            class="px-3 py-2 rounded-lg font-mono text-[0.68rem] uppercase tracking-[0.1em] text-(--ink-faint) hover:bg-(--paper-soft) no-underline"
            @click="emit('close')"
          >
            Public Site ↗
          </NuxtLink>
        </div>
      </aside>
    </div>
  </Teleport>
</template>
