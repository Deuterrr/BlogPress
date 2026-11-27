<script setup lang="ts">
/** Horizontal snap-scrolling card rail preserving the legacy BlogPress card dimensions. */
import type { BlogDto, FetchStatusValue } from '~~/shared/types/blog'
import * as fontStyles from '~/utils/fontStyles'

defineProps<{
  fetchStatus: FetchStatusValue
  blogs: BlogDto[]
}>()
</script>

<template>
  <BlogsDataStateRenderer :fetch-status="fetchStatus">
    <div class="flex min-w-0 overflow-x-auto scroll-smooth snap-x snap-mandatory gap-4 px-12 scroll-px-12 pb-2 no-scrollbar box-border">
      <NuxtLink
        v-for="blog in blogs"
        :key="blog.id"
        :to="`/blogs/${blog.id}`"
        class="shrink-0 w-[320px] snap-start flex flex-col gap-2 no-underline group"
      >
        <div class="h-[360px] bg-gray-200 overflow-hidden">
          <img
            v-if="blog.image"
            :src="blog.image"
            :alt="blog.title"
            class="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
          >
        </div>
        <h2 :class="[fontStyles.cardTitle, 'group-hover:text-(--dark-blue-soft) transition-colors']">
          {{ blog.title }}
        </h2>
        <p :class="[fontStyles.cardBody, 'px-[2px] text-(--dark-grey)']">
          {{ blog.description }}
        </p>
      </NuxtLink>
    </div>
  </BlogsDataStateRenderer>
</template>
