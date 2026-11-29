<script setup lang="ts">
/**
 * Desktop Minimalist Swiss Rail paired with a mobile Swiss Paper top bar
 * and full-screen editorial curtain navigation menu.
 */
const SCROLL_DELTA_PX = 6 // Ignore sub-6px scroll jitter
const TOP_THRESHOLD_PX = 120 // Keep expanded 80px desktop rail until past hero intro

const route = useRoute()
const { loggedIn, user } = useUserSession()

const isOpen = ref(false)
const isScrolled = ref(false)
const isCompact = ref(false)
const scrollProgress = ref(0)

let lastScrollY = 0
let rafId: number | null = null

const desktopNavItems = [
  { label: 'Home', to: '/' },
  { label: 'All Blogs', to: '/blogs' },
  { label: 'Search', to: '/search' },
  { label: 'About', to: '/about' },
  { label: 'Contributors', to: '/users' },
] as const

const mobileCurtainLinks = [
  { index: '01', label: 'Home', to: '/' },
  { index: '02', label: 'All Blogs', to: '/blogs' },
  { index: '03', label: 'Search', to: '/search' },
  { index: '04', label: 'About', to: '/about' },
  { index: '05', label: 'Contributors', to: '/users' },
] as const

const toggleMenu = () => {
  isOpen.value = !isOpen.value
}

const closeMenu = () => {
  isOpen.value = false
}

const isRouteActive = (path: string) => {
  if (path === '/') return route.path === '/'
  return route.path === path || route.path.startsWith(`${path}/`)
}

const navLinksStyle = (path: string) => [
  'editorial-link font-[Inter-SemiBold] text-[11px] uppercase tracking-[0.16em] py-1 transition-colors duration-300',
  route.path === path
    ? 'text-(--dark-blue) border-b border-(--gold)'
    : 'text-(--dark-grey) hover:text-(--dark-blue)',
]

const userInitial = computed(() => {
  const label = user.value?.displayName || user.value?.email || ''
  return label ? label.slice(0, 1).toUpperCase() : ''
})

// Throttles scroll compaction and scroll-progress indicator via rAF while
// keeping high-contrast white surface legibility at all scroll positions.
const updateScrollState = () => {
  rafId = null
  const currentY = window.scrollY
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight

  scrollProgress.value = maxScroll > 0 ? Math.min(1, Math.max(0, currentY / maxScroll)) : 0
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
  scrollProgress.value = 0
  if (import.meta.client) {
    lastScrollY = 0
    isCompact.value = false
    isScrolled.value = false
  }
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
  <!-- Desktop Minimalist Swiss Rail -->
  <header
    class="fixed top-0 left-0 right-0 hidden md:flex items-center z-300 bg-(--white)/92 backdrop-blur-md border-b border-(--light-grey) transition-[height,box-shadow] duration-300 ease-in-out motion-reduce:transition-none"
    :class="[
      isCompact ? 'h-16 shadow-[0_4px_20px_rgba(20,44,71,0.06)]' : 'h-20',
    ]"
  >
    <nav
      aria-label="Primary navigation"
      class="flex items-center justify-between w-full px-10 gap-8"
    >
      <div class="flex items-center gap-6">
        <NuxtLink
          to="/"
          class="inline-flex items-center gap-2 font-[Helvetica] text-2xl tracking-[-0.03em] text-(--dark-blue) no-underline"
        >
          <span class="w-1.5 h-1.5 bg-(--gold) inline-block shrink-0" aria-hidden="true" />
          <span>Blogpress</span>
        </NuxtLink>

        <span class="h-4 w-px bg-(--light-grey)" aria-hidden="true" />

        <ul class="flex flex-row items-center gap-6">
          <li v-for="item in desktopNavItems" :key="item.to">
            <NuxtLink :to="item.to" :class="navLinksStyle(item.to)">
              {{ item.label }}
            </NuxtLink>
          </li>
        </ul>
      </div>

      <div class="flex items-center gap-5">
        <NuxtLink
          to="/create-post"
          class="px-3.5 py-1.5 border border-(--dark-blue) text-(--dark-blue) font-[Inter-SemiBold] text-[11px] uppercase tracking-[0.16em] no-underline hover:bg-(--dark-blue) hover:text-(--white) transition-colors focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
        >
          Write
        </NuxtLink>

        <NuxtLink
          :to="loggedIn ? '/profile' : '/login'"
          :class="navLinksStyle(loggedIn ? '/profile' : '/login')"
        >
          {{ loggedIn ? 'Profile' : 'Login' }}
        </NuxtLink>

        <NuxtLink
          to="/profile"
          aria-label="User profile"
          class="flex items-center justify-center w-8 h-8 bg-(--light-cream) border border-(--gold) text-(--dark-blue) font-[Inter-SemiBold] text-xs no-underline hover:bg-(--dark-blue) hover:text-(--white) hover:border-(--dark-blue) transition-colors focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
        >
          {{ userInitial || '·' }}
        </NuxtLink>
      </div>
    </nav>

    <!-- Bottom gold scroll-progress hairline -->
    <div
      aria-hidden="true"
      class="absolute bottom-0 left-0 right-0 h-[2px] bg-(--gold) origin-left pointer-events-none"
      :style="{ transform: `scaleX(${scrollProgress})` }"
    />
  </header>

  <!-- Mobile Swiss Paper Top Bar -->
  <header
    class="md:hidden fixed top-0 left-0 right-0 z-310 h-16 bg-(--white)/95 backdrop-blur-md border-b border-(--light-grey) px-6 flex items-center justify-between transition-shadow duration-300"
    :class="isScrolled && !isOpen ? 'shadow-[0_4px_20px_rgba(20,44,71,0.06)]' : ''"
  >
    <NuxtLink
      to="/"
      class="inline-flex items-center gap-2 font-[Helvetica] text-xl tracking-[-0.03em] text-(--dark-blue) no-underline"
      @click="closeMenu"
    >
      <span class="w-1.5 h-1.5 bg-(--gold) inline-block shrink-0" aria-hidden="true" />
      <span>Blogpress</span>
    </NuxtLink>

    <button
      type="button"
      class="inline-flex items-center gap-3 py-2 cursor-pointer text-(--dark-blue) focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
      :aria-expanded="isOpen"
      aria-controls="mobile-nav-drawer"
      aria-label="Toggle navigation menu"
      @click="toggleMenu"
    >
      <span class="text-[10px] font-[Inter-SemiBold] uppercase tracking-[0.18em]">
        {{ isOpen ? 'Close' : 'Menu' }}
      </span>
      <span class="relative w-6 h-3 flex flex-col justify-between items-center" aria-hidden="true">
        <span
          class="hamburger-bar block w-6 h-[1.5px] bg-(--dark-blue) origin-center"
          :class="isOpen ? 'translate-y-[5px] rotate-45' : ''"
        />
        <span
          class="hamburger-bar block w-6 h-[1.5px] bg-(--dark-blue) origin-center"
          :class="isOpen ? '-translate-y-[5.5px] -rotate-45' : ''"
        />
      </span>
    </button>

    <!-- Mobile bottom gold scroll-progress hairline (hidden while menu curtain is open) -->
    <div
      v-show="!isOpen"
      aria-hidden="true"
      class="absolute bottom-0 left-0 right-0 h-[2px] bg-(--gold) origin-left pointer-events-none"
      :style="{ transform: `scaleX(${scrollProgress})` }"
    />
  </header>

  <!-- Mobile Full-Screen Swiss Paper Curtain Menu -->
  <nav
    id="mobile-nav-drawer"
    aria-label="Mobile navigation"
    :aria-hidden="!isOpen"
    class="md:hidden fixed inset-0 z-300 pt-16 bg-(--white) border-l-4 border-l-(--gold) flex flex-col justify-between overflow-y-auto transition-all duration-400 ease-in-out motion-reduce:transition-none"
    :class="
      isOpen
        ? 'translate-y-0 opacity-100 pointer-events-auto'
        : '-translate-y-full opacity-0 pointer-events-none'
    "
  >
    <div class="px-6 py-8 flex-1 flex flex-col justify-between gap-8">
      <div class="flex items-center justify-between text-[10px] font-[Inter-SemiBold] uppercase tracking-[0.2em] text-(--dark-grey)">
        <span>Navigation</span>
        <span>Campus Edition</span>
      </div>

      <ul class="flex flex-col border-t border-(--light-grey) my-auto">
        <li
          v-for="(item, idx) in mobileCurtainLinks"
          :key="item.to"
          class="border-b border-(--light-grey) transition-all duration-300 motion-reduce:transition-none"
          :style="{ transitionDelay: isOpen ? `${idx * 40}ms` : '0ms' }"
          :class="isOpen ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'"
        >
          <NuxtLink
            :to="item.to"
            class="flex items-center justify-between py-4 no-underline group focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-[-2px]"
            @click="closeMenu"
          >
            <span class="flex items-baseline gap-4">
              <span class="text-[11px] font-[Inter-SemiBold] tracking-[0.16em] text-(--dark-blue-soft)">
                {{ item.index }}
              </span>
              <span
                class="font-[Helvetica] text-3xl sm:text-4xl leading-[1.1] tracking-[-0.03em] transition-colors"
                :class="
                  isRouteActive(item.to)
                    ? 'text-(--dark-blue)'
                    : 'text-(--black) group-hover:text-(--dark-blue)'
                "
              >
                {{ item.label }}
              </span>
            </span>

            <span
              v-if="isRouteActive(item.to)"
              class="w-2.5 h-2.5 bg-(--gold) inline-block shrink-0"
              aria-hidden="true"
            />
            <span
              v-else
              class="text-sm text-(--dark-grey) group-hover:text-(--dark-blue) group-hover:translate-x-1 transition-all"
              aria-hidden="true"
            >
              →
            </span>
          </NuxtLink>
        </li>
      </ul>
    </div>

    <!-- Warm-cream bottom utility footer -->
    <div class="bg-(--light-cream) border-t border-(--gold) px-6 py-6 flex flex-col gap-5">
      <NuxtLink
        to="/create-post"
        class="editorial-btn w-full justify-center"
        @click="closeMenu"
      >
        <span>Write a Dispatch</span>
        <span class="editorial-btn-arrow" aria-hidden="true">→</span>
      </NuxtLink>

      <div class="flex flex-wrap items-center justify-between gap-4 text-xs">
        <template v-if="loggedIn && user">
          <span class="font-[Inter-Regular] text-(--dark-grey) truncate max-w-[65%]">
            {{ user.displayName || user.email }}
          </span>
          <NuxtLink
            to="/profile"
            class="editorial-link text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-blue)"
            @click="closeMenu"
          >
            Profile
          </NuxtLink>
        </template>

        <template v-else>
          <div class="flex items-center gap-5">
            <NuxtLink
              to="/login"
              class="editorial-link text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-blue)"
              @click="closeMenu"
            >
              Login
            </NuxtLink>
            <NuxtLink
              to="/register"
              class="editorial-link text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-blue-soft)"
              @click="closeMenu"
            >
              Register
            </NuxtLink>
          </div>
          <NuxtLink
            to="/getstarted"
            class="editorial-link text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)"
            @click="closeMenu"
          >
            Get Started
          </NuxtLink>
        </template>
      </div>
    </div>
  </nav>
</template>
