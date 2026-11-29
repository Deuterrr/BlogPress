<script setup lang="ts">
import type { FetchStatusValue } from '~~/shared/types/blog'
import { FetchStatus } from '~~/shared/types/blog'

defineProps<{
  fetchStatus: FetchStatusValue
}>()
</script>

<template>
  <slot v-if="fetchStatus === FetchStatus.LOADING" name="loading">
    <BlogsSkeletonBlogs />
  </slot>
  <slot
    v-else-if="fetchStatus === FetchStatus.CONNECTION_ERROR || fetchStatus === FetchStatus.UNKNOWN_ERROR"
    name="error"
  >
    <BlogsFetchError />
  </slot>
  <slot v-else-if="fetchStatus === FetchStatus.EMPTY" name="empty">
    <BlogsEmptyBlogs />
  </slot>
  <slot v-else-if="fetchStatus === FetchStatus.SUCCESS" />
</template>
