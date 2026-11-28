<script setup lang="ts">
/**
 * Minimalist Warm Broadsheet sticky masthead showing strictly Logo, Search,
 * and Burger across both mobile and desktop viewports, paired with a floating
 * navigation panel for full site access.
 */
import type { MediaLink, NavItem } from '~/components/AppNavPanel.vue'
import * as fontStyles from '~/utils/fontStyles'
import { pageContainer } from '~/utils/layout'

const route = useRoute()
const router = useRouter()

const isOpen = ref(false)
const isScrolled = ref(false)
const burgerButtonRef = ref<HTMLButtonElement | null>(null)

const navItems: readonly NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'Search', to: '/search' },
  { label: 'Archive', to: '/blogs' },
  { label: 'About', to: '/about' },
]

const mediaLinks: readonly MediaLink[] = [
  {
    label: 'Email',
    href: 'mailto:contact@blogpress.com',
    display: 'contact@blogpress.com',
    icon: 'email',
  },
  {
    label: 'Instagram',
    href: '#',
    display: 'blogpress_',
    icon: 'instagram',
  },
  {
    label: 'X / Twitter',
    href: '#',
    display: 'blogpress_',
    icon: 'x',
  },
]

const isActive = (path: string) => {
  if (path === '/') return route.path === '/'
  return route.path === path || route.path.startsWith(`${path}/`)
}

const isSearchActive = computed(() => isActive('/search'))

const handleScroll = () => {
  isScrolled.value = window.scrollY > 4
}

const focusSearchInput = () => {
  const input = document.getElementById('editorial-search-input')
  if (input instanceof HTMLInputElement) {
    input.focus()
  }
}

const handleSearchClick = async (event: MouseEvent) => {
  if (isOpen.value) {
    isOpen.value = false
  }

  // When already on the search page, keep clicks responsive by jumping focus
  // straight into the archive query input.
  if (route.path === '/search') {
    event.preventDefault()
    await nextTick()
    focusSearchInput()
  }
}

const closePanel = async (restoreFocus: boolean) => {
  if (!isOpen.value) return
  isOpen.value = false

  if (restoreFocus) {
    await nextTick()
    burgerButtonRef.value?.focus()
  }
}

// Allow power users to press "/" outside editable fields to jump directly
// to the archive search input without crowding the masthead with an input box.
const handleGlobalShortcut = async (event: KeyboardEvent) => {
  if (isOpen.value || event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) {
    return
  }

  const target = event.target as HTMLElement | null
  if (
    target
    && (target.tagName === 'INPUT'
      || target.tagName === 'TEXTAREA'
      || target.tagName === 'SELECT'
      || target.isContentEditable)
  ) {
    return
  }

  event.preventDefault()
  if (route.path !== '/search') {
    await router.push('/search')
  }
  await nextTick()
  focusSearchInput()
}

// Lock page scroll while the floating panel is open and compensate for the
// scrollbar gutter so desktop layouts do not jitter horizontally.
let previousOverflow = ''
let previousBodyPaddingRight = ''

const applyScrollLock = (locked: boolean) => {
  if (!import.meta.client) return

  if (locked) {
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth
    previousOverflow = document.documentElement.style.overflow
    previousBodyPaddingRight = document.body.style.paddingRight

    document.documentElement.style.overflow = 'hidden'
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`
    }
  } else {
    document.documentElement.style.overflow = previousOverflow
    document.body.style.paddingRight = previousBodyPaddingRight
  }
}

watch(isOpen, (open) => {
  applyScrollLock(open)
})

watch(
  () => route.fullPath,
  () => {
    isOpen.value = false
  },
)

// Track scroll position client-side so the top-of-page masthead stays
// borderless and transparent until content begins scrolling beneath it.
onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('keydown', handleGlobalShortcut)
})

onBeforeUnmount(() => {
  if (isOpen.value) {
    applyScrollLock(false)
  }
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('keydown', handleGlobalShortcut)
})
</script>

<template>
  <header
    class="sticky top-0 z-40 w-full border-b transition-colors duration-200"
    :class="
      isScrolled
        ? 'bg-(--paper)/92 backdrop-blur-md border-(--rule)'
        : 'bg-transparent border-transparent'
    "
  >
    <div :class="[pageContainer, 'h-18 sm:h-20 flex items-center justify-between gap-6']">
      <!-- Logo / Wordmark -->
      <NuxtLink
        to="/"
        class="flex items-baseline gap-3 no-underline group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--navy)"
        @click="isOpen = false"
      >
        <span :class="[fontStyles.mastheadWordmark, 'group-hover:text-(--ink) transition-colors']">
          Blogpress
        </span>
        <span class="hidden sm:inline-block font-mono text-[10px] uppercase tracking-[0.2em] text-(--ink-faint) border-l border-(--rule-strong) pl-3">
          Wall Magazine
        </span>
      </NuxtLink>

      <!-- Minimal utility actions: Search + Burger across mobile & desktop -->
      <div class="flex items-center gap-1 sm:gap-1.5 -mr-2">
        <NuxtLink
          to="/search"
          aria-label="Search archive"
          title="Search (/)"
          :aria-current="isSearchActive ? 'page' : undefined"
          class="relative inline-flex items-center justify-center h-10 w-10 transition-colors hover:bg-(--paper-soft) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--navy)"
          :class="isSearchActive ? 'text-(--navy)' : 'text-(--ink) hover:text-(--navy)'"
          @click="handleSearchClick"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="19"
            height="19"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.8-3.8" />
          </svg>
          <span
            v-if="isSearchActive"
            class="absolute bottom-1.5 w-1 h-1 rounded-full bg-(--brass)"
            aria-hidden="true"
          />
        </NuxtLink>

        <button
          ref="burgerButtonRef"
          type="button"
          class="group inline-flex items-center justify-center h-10 w-10 text-(--ink) hover:text-(--navy) hover:bg-(--paper-soft) transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--navy)"
          :aria-expanded="isOpen"
          aria-controls="site-nav-panel"
          :aria-label="isOpen ? 'Close navigation menu' : 'Open navigation menu'"
          @click="isOpen = !isOpen"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="21"
            height="21"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true"
          >
            <line x1="3.5" x2="20.5" y1="9" y2="9" />
            <line
              x1="7.5"
              x2="20.5"
              y1="15"
              y2="15"
              class="transition-all duration-200 group-hover:[transform:translateX(-2px)]"
            />
          </svg>
        </button>
      </div>
    </div>

    <AppNavPanel
      :open="isOpen"
      :nav-items="navItems"
      :media-links="mediaLinks"
      :is-active="isActive"
      @close="closePanel"
    />
  </header>
</template>
