<script setup lang="ts">
/**
 * Fixed top editorial navigation bar with double-rule bottom divider and
 * full-screen mobile slide-out drawer.
 */
import * as fontStyles from '~/utils/fontStyles'

const route = useRoute()
const { loggedIn, user } = useUserSession()
const isOpen = ref(false)

const toggleMenu = () => {
  isOpen.value = !isOpen.value
}

const closeMenu = () => {
  isOpen.value = false
}

const navLinksStyle = (path: string) => [
  fontStyles.navText,
  'overflow-x-hidden text-center pt-1 px-3 inline-block',
  'hover:font-[Inter-SemiBold] hover:tracking-[-0.2px] hover:border-(--light-grey) hover:text-(--black)',
  route.path === path
    ? 'font-[Inter-SemiBold] border-(--light-grey) text-(--dark-grey) tracking-[-0.2px] pb-2 border-b-8'
    : 'text-(--dark-grey) border-(--white) pb-4 animated-bottom-border',
]

const userInitial = computed(() => {
  const label = user.value?.displayName || user.value?.email || ''
  return label ? label.slice(0, 1).toUpperCase() : ''
})
</script>

<template>
  <!-- Desktop navbar: z-300 keeps fixed header above editorial content -->
  <div class="fixed top-0 left-0 hidden md:flex flex-col w-full items-center z-300 bg-(--white)">
    <nav class="grid grid-cols-2 w-full pt-6">
      <div class="flex items-end pl-11 gap-12">
        <NuxtLink
          to="/"
          :class="[fontStyles.pageTitle, 'text-(--dark-blue-soft) pb-4 no-underline']"
        >
          Blogpress
        </NuxtLink>
        <div class="flex flex-row">
          <ul class="flex flex-row items-end">
            <li class="flex items-end">
              <NuxtLink to="/" :class="navLinksStyle('/')">Home</NuxtLink>
            </li>
            <li class="flex items-end">
              <NuxtLink to="/search" :class="navLinksStyle('/search')">Search</NuxtLink>
            </li>
            <li class="flex items-end">
              <NuxtLink to="/blogs" :class="navLinksStyle('/blogs')">All Blogs</NuxtLink>
            </li>
            <li class="flex items-end">
              <NuxtLink to="/about" :class="navLinksStyle('/about')">About</NuxtLink>
            </li>
          </ul>
        </div>
      </div>

      <div class="flex flex-row gap-12 items-center justify-end pr-12">
        <div class="flex flex-row h-full">
          <ul class="flex flex-row">
            <li class="flex items-end">
              <NuxtLink to="/create-post" :class="navLinksStyle('/create-post')">Create</NuxtLink>
            </li>
            <li class="flex items-end">
              <NuxtLink
                :to="loggedIn ? '/profile' : '/login'"
                :class="navLinksStyle(loggedIn ? '/profile' : '/login')"
              >
                {{ loggedIn ? 'Notification' : 'Login' }}
              </NuxtLink>
            </li>
            <li class="flex items-end mb-2 ml-10">
              <NuxtLink to="/profile" aria-label="User profile">
                <div
                  class="flex items-center justify-center w-11 h-11 bg-(--light-grey) text-(--dark-blue) font-[Inter-SemiBold]"
                >
                  {{ userInitial }}
                </div>
              </NuxtLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>

    <div class="w-full flex flex-col gap-2 px-12">
      <div class="w-full border-b-4 border-(--light-grey)" />
      <div class="w-full border-b-2 border-(--light-grey)" />
    </div>
  </div>

  <!-- Mobile hamburger toggle -->
  <button
    type="button"
    class="md:hidden fixed top-4 right-4 z-310 cursor-pointer p-2"
    :class="isOpen ? 'text-(--white)' : 'text-(--black)'"
    aria-label="Toggle menu"
    @click="toggleMenu"
  >
    <svg
      v-if="isOpen"
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
    <svg
      v-else
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <line x1="4" x2="20" y1="6" y2="6" />
      <line x1="4" x2="20" y1="12" y2="12" />
      <line x1="4" x2="20" y1="18" y2="18" />
    </svg>
  </button>

  <!-- Mobile slide-out drawer -->
  <div
    class="md:hidden fixed top-0 left-0 h-screen w-screen z-300 transform transition-transform duration-300 ease-in-out bg-(--black)"
    :class="isOpen ? 'translate-x-0' : 'translate-x-full'"
  >
    <ul class="flex flex-col items-center justify-center h-full space-y-6 font-[Helvetica] text-xl text-(--white)">
      <li><NuxtLink to="/" @click="closeMenu">Home</NuxtLink></li>
      <li><NuxtLink to="/blogs" @click="closeMenu">Blogs</NuxtLink></li>
      <li><NuxtLink to="/search" @click="closeMenu">Search</NuxtLink></li>
      <li><NuxtLink to="/about" @click="closeMenu">About</NuxtLink></li>
      <li><NuxtLink to="/create-post" @click="closeMenu">Create</NuxtLink></li>
      <li><NuxtLink to="/users" @click="closeMenu">Users</NuxtLink></li>
      <li><NuxtLink to="/profile" @click="closeMenu">Profile</NuxtLink></li>
      <li v-if="!loggedIn"><NuxtLink to="/login" @click="closeMenu">Login</NuxtLink></li>
      <li v-if="!loggedIn"><NuxtLink to="/register" @click="closeMenu">Register</NuxtLink></li>
    </ul>
  </div>
</template>
