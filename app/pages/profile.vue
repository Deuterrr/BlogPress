<script setup lang="ts">
/** Authenticated user profile view with sign-out and authoring shortcuts. */
import * as fontStyles from '~/utils/fontStyles'

const router = useRouter()
const { loggedIn, user, logout } = useAuth()

async function handleLogout() {
  await logout()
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
      <div class="flex flex-wrap items-center gap-2 font-mono text-xs uppercase tracking-wider">
        <span class="px-2.5 py-1 bg-(--dark-blue) text-(--white)">
          {{ user.role === 'super_admin' ? 'Super Admin' : 'Author' }}
        </span>
        <span
          v-if="user.isVerified"
          class="px-2.5 py-1 border border-(--gold) text-(--dark-blue)"
        >
          Verified
        </span>
        <span v-if="user.organizationName" class="text-(--dark-grey)">
          · {{ user.organizationName }}
        </span>
      </div>
      <div class="flex flex-wrap gap-4 pt-4">
        <NuxtLink
          to="/dashboard"
          class="px-5 py-2.5 bg-(--dark-blue) text-(--white) font-[Inter-SemiBold] no-underline hover:bg-(--dark-blue-soft)"
        >
          Open Dashboard
        </NuxtLink>
        <NuxtLink
          to="/create-post"
          class="px-5 py-2.5 border-2 border-(--dark-blue) text-(--dark-blue) font-[Inter-SemiBold] no-underline hover:bg-(--dark-blue) hover:text-(--white) transition-colors"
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
