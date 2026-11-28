<script setup lang="ts">
/**
 * Sticky Swiss Gallery editorial navigation bar with reader-first links
 * and a minimalist full-screen mobile index drawer.
 */
import { pageContainer } from '~/utils/layout'

const route = useRoute()
const isOpen = ref(false)

const navItems = [
  { label: 'Board', to: '/' },
  { label: 'Archive', to: '/blogs' },
  { label: 'Search', to: '/search' },
  { label: 'About', to: '/about' },
] as const

const isActiveRoute = (path: string) => {
  if (path === '/') return route.path === '/'
  return route.path === path || route.path.startsWith(`${path}/`)
}

const toggleMenu = () => {
  isOpen.value = !isOpen.value
}

const closeMenu = () => {
  isOpen.value = false
}

// Close the mobile navigation overlay automatically whenever route navigation completes.
watch(() => route.fullPath, () => {
  isOpen.value = false
})
</script>

<template>
  <!-- Sticky translucent header keeps editorial masthead accessible without obscuring content -->
  <header class="sticky top-0 z-40 w-full bg-(--surface)/92 backdrop-blur-md border-b border-(--rule)">
    <div :class="[pageContainer, 'h-16 flex items-center justify-between gap-6']">
      <div class="flex items-baseline gap-4">
        <NuxtLink
          to="/"
          class="font-editorial-serif text-[1.85rem] leading-none tracking-[-0.02em] text-(--ink) no-underline"
        >
          Blogpress
        </NuxtLink>
        <span class="hidden sm:inline-block font-editorial-mono text-[0.68rem] uppercase tracking-[0.16em] text-(--ink-subtle) border-l border-(--rule) pl-4">
          Wall Magazine
        </span>
      </div>

      <nav aria-label="Primary navigation" class="hidden md:block">
        <ul class="flex items-center gap-8">
          <li v-for="item in navItems" :key="item.to">
            <NuxtLink
              :to="item.to"
              :data-active="isActiveRoute(item.to)"
              class="swiss-link font-editorial-sans text-[0.875rem] tracking-[0.01em] py-1 no-underline transition-colors"
              :class="
                isActiveRoute(item.to)
                  ? 'text-(--ink) font-medium'
                  : 'text-(--ink-muted) hover:text-(--ink)'
              "
            >
              {{ item.label }}
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <button
        type="button"
        class="md:hidden inline-flex items-center gap-2 font-editorial-mono text-[0.72rem] uppercase tracking-[0.14em] text-(--ink) py-2 px-1 cursor-pointer"
        :aria-expanded="isOpen"
        aria-label="Toggle navigation menu"
        @click="toggleMenu"
      >
        <span>{{ isOpen ? 'Close' : 'Menu' }}</span>
        <span class="inline-flex flex-col gap-1 w-4" aria-hidden="true">
          <span
            class="block h-[1px] w-full bg-current transition-transform duration-200"
            :class="isOpen ? 'translate-y-[2.5px] rotate-45' : ''"
          />
          <span
            class="block h-[1px] w-full bg-current transition-transform duration-200"
            :class="isOpen ? '-translate-y-[2.5px] -rotate-45' : ''"
          />
        </span>
      </button>
    </div>
  </header>

  <!-- Full-screen mobile Swiss typography drawer -->
  <Transition
    enter-active-class="transition-opacity duration-200 ease-out"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition-opacity duration-150 ease-in"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div
      v-if="isOpen"
      class="md:hidden fixed inset-0 top-16 z-30 bg-(--surface) flex flex-col justify-between px-6 py-10 border-t border-(--rule)"
    >
      <nav aria-label="Mobile navigation">
        <ul class="flex flex-col divide-y divide-(--rule) border-y border-(--rule)">
          <li v-for="(item, index) in navItems" :key="item.to">
            <NuxtLink
              :to="item.to"
              class="flex items-baseline justify-between py-5 no-underline group"
              @click="closeMenu"
            >
              <span class="flex items-baseline gap-4">
                <span class="font-editorial-mono text-[0.72rem] text-(--ink-subtle)">
                  {{ String(index + 1).padStart(2, '0') }}
                </span>
                <span
                  class="font-editorial-serif text-[2.25rem] leading-none"
                  :class="isActiveRoute(item.to) ? 'italic text-(--ink)' : 'text-(--ink)'"
                >
                  {{ item.label }}
                </span>
              </span>
              <span class="font-editorial-mono text-xs text-(--ink-subtle)">↗</span>
            </NuxtLink>
          </li>
        </ul>
      </nav>

      <div class="pt-6 flex items-center justify-between font-editorial-mono text-[0.7rem] uppercase tracking-[0.12em] text-(--ink-subtle)">
        <span>Campus Edition</span>
        <span>Informatics Desk</span>
      </div>
    </div>
  </Transition>
</template>
