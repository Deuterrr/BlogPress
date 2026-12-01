<script setup lang="ts">
/**
 * Viewport-fixed, role-aware dashboard sidebar navigation with desktop rail
 * and mobile drawer. Places the serif Create Post CTA above Workspace links
 * and uses a quiet paper + brass active state so opened routes stay unobtrusive.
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
])

const adminItems = [
  { label: 'Author Approvals', to: '/dashboard/approvals', exact: false },
  { label: 'Users', to: '/dashboard/users', exact: false },
]

const isCreateActive = computed(() => route.path === '/create-post')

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
  <!-- Desktop viewport-fixed left rail (out of document flow to prevent scroll drift) -->
  <aside
    aria-label="Dashboard navigation"
    class="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:w-64 lg:flex-col border-r border-(--rule) bg-(--paper-soft) overflow-hidden"
  >
    <div class="h-16 px-5 border-b border-(--rule) flex items-center shrink-0">
      <NuxtLink
        to="/dashboard"
        class="inline-flex flex-col gap-0.5 no-underline group"
      >
        <span class="font-serif text-[1.45rem] leading-none tracking-[-0.02em] text-(--navy) group-hover:text-(--ink) transition-colors">
          Blogpress
        </span>
        <span class="font-mono text-[0.58rem] uppercase tracking-[0.2em] font-medium text-(--brass)">
          Editorial Studio
        </span>
      </NuxtLink>
    </div>

    <div class="p-3.5 flex flex-col gap-5">
      <!-- Primary creation CTA positioned above Workspace navigation -->
      <NuxtLink
        to="/create-post"
        class="w-full px-4 py-2.5 rounded-lg font-serif text-[1.05rem] leading-none font-medium tracking-[-0.01em] no-underline transition-colors flex items-center justify-center gap-1.5"
        :class="
          isCreateActive
            ? 'bg-(--ink) text-(--paper) ring-1 ring-(--brass)'
            : 'bg-(--navy) text-(--paper) hover:bg-(--ink)'
        "
      >
        <span aria-hidden="true">+</span>
        <span>Create Post</span>
      </NuxtLink>

      <nav class="flex flex-col gap-5">
        <div class="flex flex-col gap-1">
          <span class="px-3 pb-1 font-mono text-[0.62rem] uppercase tracking-[0.18em] font-medium text-(--brass)">
            Workspace
          </span>
          <NuxtLink
            v-for="item in workspaceItems"
            :key="item.to"
            :to="item.to"
            :aria-current="isActive(item.to, item.exact) ? 'page' : undefined"
            class="px-3 py-2 rounded-lg font-sans text-sm no-underline transition-colors flex items-center justify-between"
            :class="
              isActive(item.to, item.exact)
                ? 'bg-(--paper) text-(--ink) font-semibold border border-(--rule-strong)'
                : 'font-medium text-(--ink-muted) border border-transparent hover:bg-(--paper)/60 hover:text-(--ink)'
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
          <span class="px-3 pb-1 font-mono text-[0.62rem] uppercase tracking-[0.18em] font-medium text-(--brass)">
            Administration
          </span>
          <NuxtLink
            v-for="item in adminItems"
            :key="item.to"
            :to="item.to"
            :aria-current="isActive(item.to, item.exact) ? 'page' : undefined"
            class="px-3 py-2 rounded-lg font-sans text-sm no-underline transition-colors flex items-center justify-between"
            :class="
              isActive(item.to, item.exact)
                ? 'bg-(--paper) text-(--ink) font-semibold border border-(--rule-strong)'
                : 'font-medium text-(--ink-muted) border border-transparent hover:bg-(--paper)/60 hover:text-(--ink)'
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

      <aside class="relative z-10 w-72 max-w-[85vw] h-dvh bg-(--paper-soft) border-r border-(--rule) flex flex-col shadow-xl overflow-hidden">
        <div class="h-16 px-5 border-b border-(--rule) flex items-center justify-between shrink-0">
          <NuxtLink
            to="/dashboard"
            class="inline-flex flex-col gap-0.5 no-underline"
            @click="emit('close')"
          >
            <span class="font-serif text-[1.4rem] leading-none text-(--navy)">
              Blogpress
            </span>
            <span class="font-mono text-[0.58rem] uppercase tracking-[0.2em] font-medium text-(--brass)">
              Editorial Studio
            </span>
          </NuxtLink>
          <button
            type="button"
            aria-label="Close sidebar"
            class="inline-flex items-center justify-center w-9 h-9 rounded-lg text-(--ink-muted) hover:bg-(--paper) hover:text-(--ink) cursor-pointer"
            @click="emit('close')"
          >
            ✕
          </button>
        </div>

        <div class="p-3.5 flex flex-col gap-5">
          <NuxtLink
            to="/create-post"
            class="w-full px-4 py-2.5 rounded-lg font-serif text-[1.05rem] leading-none font-medium tracking-[-0.01em] no-underline transition-colors flex items-center justify-center gap-1.5"
            :class="
              isCreateActive
                ? 'bg-(--ink) text-(--paper) ring-1 ring-(--brass)'
                : 'bg-(--navy) text-(--paper) hover:bg-(--ink)'
            "
            @click="emit('close')"
          >
            <span aria-hidden="true">+</span>
            <span>Create Post</span>
          </NuxtLink>

          <nav class="flex flex-col gap-5">
            <div class="flex flex-col gap-1">
              <span class="px-3 pb-1 font-mono text-[0.62rem] uppercase tracking-[0.18em] font-medium text-(--brass)">
                Workspace
              </span>
              <NuxtLink
                v-for="item in workspaceItems"
                :key="item.to"
                :to="item.to"
                :aria-current="isActive(item.to, item.exact) ? 'page' : undefined"
                class="px-3 py-2 rounded-lg font-sans text-sm no-underline transition-colors flex items-center justify-between"
                :class="
                  isActive(item.to, item.exact)
                    ? 'bg-(--paper) text-(--ink) font-semibold border border-(--rule-strong)'
                    : 'font-medium text-(--ink-muted) border border-transparent hover:bg-(--paper)/60 hover:text-(--ink)'
                "
                @click="emit('close')"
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
              <span class="px-3 pb-1 font-mono text-[0.62rem] uppercase tracking-[0.18em] font-medium text-(--brass)">
                Administration
              </span>
              <NuxtLink
                v-for="item in adminItems"
                :key="item.to"
                :to="item.to"
                :aria-current="isActive(item.to, item.exact) ? 'page' : undefined"
                class="px-3 py-2 rounded-lg font-sans text-sm no-underline transition-colors flex items-center justify-between"
                :class="
                  isActive(item.to, item.exact)
                    ? 'bg-(--paper) text-(--ink) font-semibold border border-(--rule-strong)'
                    : 'font-medium text-(--ink-muted) border border-transparent hover:bg-(--paper)/60 hover:text-(--ink)'
                "
                @click="emit('close')"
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
      </aside>
    </div>
  </Teleport>
</template>
