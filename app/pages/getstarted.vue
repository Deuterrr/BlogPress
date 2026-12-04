<script setup lang="ts">
import * as fontStyles from '~/utils/fontStyles'
</script>

<template>
  <div class="w-full max-w-4xl mx-auto px-6 py-16 flex flex-col gap-6">
    <p :class="fontStyles.bodyHeader">
      WELCOME
    </p>
    <h1 :class="[fontStyles.pageTitle, 'text-(--dark-blue-soft)']">
      Get Started with Blogpress
    </h1>
    <p :class="[fontStyles.bodyText, 'text-(--dark-grey) max-w-2xl']">
      Publish campus updates, technical write-ups, and community stories in one searchable editorial archive.
    </p>
    <div class="flex gap-4 pt-2">
      <NuxtLink
        to="/register"
        class="px-6 py-3 bg-(--dark-blue) text-(--white) font-[Inter-SemiBold] no-underline"
      >
        Create an Account
      </NuxtLink>
      <NuxtLink
        to="/blogs"
        class="px-6 py-3 border-2 border-(--dark-blue) text-(--dark-blue) font-[Inter-SemiBold] no-underline"
      >
        Browse Blogs
      </NuxtLink>
    </div>
  </div>
</template>
