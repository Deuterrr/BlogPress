<script setup lang="ts">
/**
 * Minimalist Warm Broadsheet sticky masthead navigation.
 * Keeps public navigation strictly reader-focused (Board, Archive, Search, About)
 * without auth or authoring clutter.
 */
import * as fontStyles from '~/utils/fontStyles'
import { pageContainer } from '~/utils/layout'

const route = useRoute()
const isOpen = ref(false)
const isScrolled = ref(false)

const navItems = [
  { label: 'Board', to: '/' },
  { label: 'Archive', to: '/blogs' },
  { label: 'Search', to: '/search' },
  { label: 'About', to: '/about' },
] as const

const isActive = (path: string) => {
  if (path === '/') return route.path === '/'
  return route.path === path || route.path.startsWith(`${path}/`)
}

const handleScroll = () => {
  isScrolled.value = window.scrollY > 4
}

// Track scroll position client-side so the top-of-page masthead stays
// borderless and transparent until content begins scrolling beneath it.
onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
})

watch(
  () => route.path,
  () => {
    isOpen.value = false
  },
)
</script>

<template>
  <!-- Sticky masthead: transparent & borderless at scroll top, frosted paper on scroll -->
  <header
    class="sticky top-0 z-40 w-full border-b transition-colors duration-200"
    :class="
      isScrolled || isOpen
        ? 'bg-(--paper)/92 backdrop-blur-md border-(--rule)'
        : 'bg-transparent border-transparent'
    "
  >
    <div :class="[pageContainer, 'h-18 sm:h-20 flex items-center justify-between gap-6']">
      <NuxtLink
        to="/"
        class="flex items-baseline gap-3 no-underline group"
      >
        <span :class="[fontStyles.mastheadWordmark, 'group-hover:text-(--ink) transition-colors']">
          Blogpress
        </span>
        <span class="hidden sm:inline-block font-mono text-[10px] uppercase tracking-[0.2em] text-(--ink-faint) border-l border-(--rule-strong) pl-3">
          Wall Magazine
        </span>
      </NuxtLink>

      <!-- Desktop navigation -->
      <nav aria-label="Primary navigation" class="hidden md:flex items-center gap-8">
        <NuxtLink
          v-for="item in navItems"
          :key="item.to"
          :to="item.to"
          :data-active="isActive(item.to)"
          :class="[
            fontStyles.navText,
            'editorial-link py-1 no-underline transition-colors',
            isActive(item.to)
              ? 'text-(--navy)'
              : 'text-(--ink-muted) hover:text-(--ink)',
          ]"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>

      <!-- Mobile menu toggle -->
      <button
        type="button"
        class="md:hidden inline-flex items-center justify-center p-2 -mr-2 text-(--ink) cursor-pointer"
        :aria-expanded="isOpen"
        aria-label="Toggle navigation menu"
        @click="isOpen = !isOpen"
      >
        <svg
          v-if="isOpen"
          xmlns="http://www.w3.org/2000/svg"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M18 6 6 18" />
          <path d="m6 6 12 12" />
        </svg>
        <svg
          v-else
          xmlns="http://www.w3.org/2000/svg"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="1.75"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <line x1="4" x2="20" y1="8" y2="8" />
          <line x1="4" x2="20" y1="16" y2="16" />
        </svg>
      </button>
    </div>

    <!-- Mobile slide-down drawer -->
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0 -translate-y-2"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-2"
    >
      <nav
        v-if="isOpen"
        aria-label="Mobile navigation"
        class="md:hidden border-t border-(--rule) bg-(--paper) px-5 py-6"
      >
        <ul class="flex flex-col divide-y divide-(--rule)">
          <li v-for="item in navItems" :key="item.to">
            <NuxtLink
              :to="item.to"
              class="flex items-center justify-between py-3.5 no-underline"
              :class="
                isActive(item.to)
                  ? 'font-serif text-2xl text-(--navy)'
                  : 'font-serif text-2xl text-(--ink-muted) hover:text-(--ink)'
              "
            >
              <span>{{ item.label }}</span>
              <span
                v-if="isActive(item.to)"
                class="w-1.5 h-1.5 rounded-full bg-(--brass)"
              />
            </NuxtLink>
          </li>
        </ul>
      </nav>
    </Transition>
  </header>
</template>
