<script setup lang="ts">
/** Dispatches loading, error, empty, and success UI states for editorial feeds. */
import type { FetchStatusValue } from '~~/shared/types/blog'
import { FetchStatus } from '~~/shared/types/blog'

defineProps<{
  fetchStatus: FetchStatusValue
}>()

const emit = defineEmits<{
  retry: []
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
    <BlogsFetchError @retry="emit('retry')" />
  </slot>
  <slot v-else-if="fetchStatus === FetchStatus.EMPTY" name="empty">
    <BlogsEmptyBlogs />
  </slot>
  <slot v-else-if="fetchStatus === FetchStatus.SUCCESS" />
</template>
