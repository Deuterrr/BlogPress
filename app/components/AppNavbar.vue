<script setup lang="ts">
/**
 * Fixed top editorial navigation bar with rAF-throttled scroll compaction,
 * crisp white contrast, and accessible animated mobile slide-out drawer.
 */
import * as fontStyles from '~/utils/fontStyles'

const SCROLL_DELTA_PX = 6 // Ignore sub-6px scroll jitter
const TOP_THRESHOLD_PX = 120 // Keep expanded header until user scrolls past hero intro

const route = useRoute()
const { loggedIn, user } = useUserSession()

const isOpen = ref(false)
const isScrolled = ref(false)
const isCompact = ref(false)

let lastScrollY = 0
let rafId: number | null = null

const isHomeTop = computed(() => route.path === '/' && !isScrolled.value)

const mobileNavLinks = computed(() => [
  { index: '01', label: 'Home', to: '/' },
  { index: '02', label: 'All Blogs', to: '/blogs' },
  { index: '03', label: 'Search', to: '/search' },
  { index: '04', label: 'About', to: '/about' },
  { index: '05', label: 'Contributors', to: '/users' },
  { index: '06', label: 'Create', to: '/create-post' },
  { index: '07', label: loggedIn.value ? 'Profile' : 'Account', to: '/profile' },
])

const toggleMenu = () => {
  isOpen.value = !isOpen.value
}

const closeMenu = () => {
  isOpen.value = false
}

const navLinksStyle = (path: string) => [
  fontStyles.navText,
  'editorial-link pb-2.5 px-1 transition-colors duration-300',
  route.path === path
    ? 'font-[Inter-SemiBold] text-(--dark-blue) border-b-2 border-(--gold)'
    : 'text-(--dark-grey) hover:text-(--dark-blue)',
]

const userInitial = computed(() => {
  const label = user.value?.displayName || user.value?.email || ''
  return label ? label.slice(0, 1).toUpperCase() : ''
})

// Throttles scroll state updates with requestAnimationFrame while preserving
// full header contrast (no 0.5 opacity fade over dark hero photography).
const updateScrollState = () => {
  rafId = null
  const currentY = window.scrollY
  isScrolled.value = currentY > TOP_THRESHOLD_PX

  if (currentY <= TOP_THRESHOLD_PX) {
    isCompact.value = false
    lastScrollY = currentY
    return
  }

  if (Math.abs(currentY - lastScrollY) <= SCROLL_DELTA_PX) {
    return
  }

  isCompact.value = currentY > lastScrollY
  lastScrollY = currentY
}

const handleScroll = () => {
  if (rafId !== null) return
  rafId = window.requestAnimationFrame(updateScrollState)
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && isOpen.value) {
    closeMenu()
  }
}

watch(isOpen, (open) => {
  if (!import.meta.client) return
  document.body.style.overflow = open ? 'hidden' : ''
})

watch(() => route.fullPath, () => {
  closeMenu()
})

onMounted(() => {
  lastScrollY = window.scrollY
  updateScrollState()
  window.addEventListener('scroll', handleScroll, { passive: true })
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll)
  window.removeEventListener('keydown', handleKeydown)
  if (rafId !== null) {
    window.cancelAnimationFrame(rafId)
  }
  if (import.meta.client) {
    document.body.style.overflow = ''
  }
})
</script>

<template>
  <!-- Desktop navbar: z-300 keeps fixed header above sticky hero and content layers -->
  <header
    class="fixed top-0 left-0 hidden md:flex flex-col w-full items-center z-300 transition-all duration-300 ease-in-out"
    :class="[
      isCompact
        ? 'bg-(--white)/95 backdrop-blur-md border-b border-(--light-grey)'
        : isHomeTop
          ? 'bg-(--white)/90 backdrop-blur-sm'
          : 'bg-(--white)',
    ]"
  >
    <nav
      aria-label="Primary navigation"
      class="flex items-end justify-between w-full px-10 gap-8 transition-all duration-300 ease-in-out"
      :class="isCompact ? 'py-3' : 'pt-5 pb-3'"
    >
      <div class="flex items-baseline gap-10">
        <NuxtLink
          to="/"
          :class="[
            fontStyles.pageTitle,
            'text-(--dark-blue) no-underline leading-none transition-transform duration-300 origin-left',
            isCompact ? 'scale-90' : 'scale-100',
          ]"
        >
          Blogpress
        </NuxtLink>

        <ul class="flex flex-row items-center gap-6">
          <li>
            <NuxtLink to="/" :class="navLinksStyle('/')">Home</NuxtLink>
          </li>
          <li>
            <NuxtLink to="/search" :class="navLinksStyle('/search')">Search</NuxtLink>
          </li>
          <li>
            <NuxtLink to="/blogs" :class="navLinksStyle('/blogs')">All Blogs</NuxtLink>
          </li>
          <li>
            <NuxtLink to="/about" :class="navLinksStyle('/about')">About</NuxtLink>
          </li>
          <li>
            <NuxtLink to="/users" :class="navLinksStyle('/users')">Contributors</NuxtLink>
          </li>
        </ul>
      </div>

      <div class="flex items-center gap-6">
        <ul class="flex flex-row items-center gap-6">
          <li>
            <NuxtLink to="/create-post" :class="navLinksStyle('/create-post')">Create</NuxtLink>
          </li>
          <li>
            <NuxtLink
              :to="loggedIn ? '/profile' : '/login'"
              :class="navLinksStyle(loggedIn ? '/profile' : '/login')"
            >
              {{ loggedIn ? 'Profile' : 'Login' }}
            </NuxtLink>
          </li>
        </ul>

        <NuxtLink
          to="/profile"
          aria-label="User profile"
          class="flex items-center justify-center w-10 h-10 bg-(--light-cream) border border-(--gold) text-(--dark-blue) font-[Inter-SemiBold] text-sm no-underline hover:bg-(--dark-blue) hover:text-(--white) hover:border-(--dark-blue) transition-colors focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
        >
          {{ userInitial || '·' }}
        </NuxtLink>
      </div>
    </nav>

    <div
      v-show="!isCompact"
      class="w-full flex flex-col gap-1.5 px-10 transition-opacity duration-300"
      :class="isHomeTop ? 'opacity-60' : 'opacity-100'"
    >
      <div class="w-full border-b-2 border-(--light-grey)" />
      <div class="w-full border-b border-(--light-grey)" />
    </div>
  </header>

  <!-- Mobile top bar -->
  <div class="md:hidden fixed top-0 left-0 right-0 z-300 bg-(--white)/95 backdrop-blur-md border-b border-(--light-grey) px-6 py-4 flex items-center justify-between">
    <NuxtLink
      to="/"
      class="font-[Helvetica] text-2xl tracking-tight text-(--dark-blue) no-underline"
      @click="closeMenu"
    >
      Blogpress
    </NuxtLink>
  </div>

  <!-- Animated 3-bar hamburger button -->
  <button
    type="button"
    class="md:hidden fixed top-3 right-4 z-310 cursor-pointer p-2.5 flex flex-col justify-center items-center gap-[5px] w-10 h-10 focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
    :aria-expanded="isOpen"
    aria-controls="mobile-nav-drawer"
    aria-label="Toggle navigation menu"
    @click="toggleMenu"
  >
    <span
      class="hamburger-bar block w-6 h-[2px]"
      :class="isOpen ? 'bg-(--white) translate-y-[7px] rotate-45' : 'bg-(--dark-blue)'"
    />
    <span
      class="hamburger-bar block w-6 h-[2px]"
      :class="isOpen ? 'bg-(--white) opacity-0' : 'bg-(--dark-blue) opacity-100'"
    />
    <span
      class="hamburger-bar block w-6 h-[2px]"
      :class="isOpen ? 'bg-(--white) -translate-y-[7px] -rotate-45' : 'bg-(--dark-blue)'"
    />
  </button>

  <!-- Mobile slide-out drawer with numbered editorial index -->
  <nav
    id="mobile-nav-drawer"
    aria-label="Mobile navigation"
    :aria-hidden="!isOpen"
    class="md:hidden fixed inset-0 z-300 transform transition-transform duration-300 ease-in-out motion-reduce:transition-none bg-(--dark-blue) overflow-y-auto px-8 py-24"
    :class="isOpen ? 'translate-x-0 pointer-events-auto' : 'translate-x-full pointer-events-none'"
  >
    <div class="flex flex-col justify-between min-h-full gap-10">
      <ul class="flex flex-col items-start gap-5">
        <li
          v-for="item in mobileNavLinks"
          :key="item.to"
          class="w-full border-b border-(--dark-blue-soft) pb-3"
        >
          <NuxtLink
            :to="item.to"
            class="flex items-baseline gap-4 no-underline text-(--white) hover:text-(--gold) transition-colors"
            @click="closeMenu"
          >
            <span class="font-[Inter-SemiBold] text-[11px] tracking-[0.18em] text-(--gold)">
              {{ item.index }}
            </span>
            <span class="font-[Helvetica] text-2xl tracking-[-0.02em]">
              {{ item.label }}
            </span>
          </NuxtLink>
        </li>
      </ul>

      <div v-if="!loggedIn" class="flex items-center gap-6 pt-2">
        <NuxtLink
          to="/login"
          class="editorial-link text-xs font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--gold)"
          @click="closeMenu"
        >
          Login
        </NuxtLink>
        <NuxtLink
          to="/register"
          class="editorial-link text-xs font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--white)"
          @click="closeMenu"
        >
          Register
        </NuxtLink>
      </div>
    </div>
  </nav>
</template>
