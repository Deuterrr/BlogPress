<script setup lang="ts">
/** Authenticated user profile view with sign-out and authoring shortcuts. */
import * as fontStyles from '~/utils/fontStyles'

const router = useRouter()
const { loggedIn, user, clear } = useUserSession()

async function handleLogout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await clear()
  await router.push('/')
}
</script>

<template>
  <div class="w-full max-w-3xl mx-auto px-6 py-12 flex flex-col gap-6">
    <h1 :class="[fontStyles.sectionTitle, 'text-left']">
      PROFILE
    </h1>

    <div
      v-if="loggedIn && user"
      class="p-8 bg-(--light-cream) border-l-8 border-(--gold) flex flex-col gap-4"
    >
      <p :class="fontStyles.bodyTitle">
        {{ user.displayName || user.email }}
      </p>
      <p :class="[fontStyles.bodyText, 'text-(--dark-grey)']">
        {{ user.email }}
      </p>
      <div class="flex flex-wrap gap-4 pt-4">
        <NuxtLink
          to="/create-post"
          class="px-5 py-2.5 bg-(--dark-blue) text-(--white) font-[Inter-SemiBold] no-underline hover:bg-(--dark-blue-soft)"
        >
          Write a New Post
        </NuxtLink>
        <button
          type="button"
          class="px-5 py-2.5 border-2 border-(--dark-blue) text-(--dark-blue) font-[Inter-SemiBold] cursor-pointer hover:bg-(--dark-blue) hover:text-(--white) transition-colors"
          @click="handleLogout"
        >
          Sign Out
        </button>
      </div>
    </div>

    <div
      v-else
      class="p-8 bg-(--light-cream) border-l-8 border-(--gold) flex flex-col gap-4"
    >
      <p :class="fontStyles.bodyText">
        Sign in to publish articles and manage your BlogPress profile.
      </p>
      <div class="flex gap-4">
        <NuxtLink
          to="/login"
          class="px-5 py-2.5 bg-(--dark-blue) text-(--white) font-[Inter-SemiBold] no-underline"
        >
          Login
        </NuxtLink>
        <NuxtLink
          to="/register"
          class="px-5 py-2.5 border-2 border-(--dark-blue) text-(--dark-blue) font-[Inter-SemiBold] no-underline"
        >
          Register
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
