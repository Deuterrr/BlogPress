/** SSR-safe composable loading active blog posts with legacy FetchStatus mapping. */
import type { BlogDto, FetchStatusValue } from '~~/shared/types/blog'
import { FetchStatus } from '~~/shared/types/blog'

export function useBlogs(key = 'blogs-list') {
  // Stable SSR key prevents duplicate hydration fetches between server and client.
  const { data, status, error, refresh } = useAsyncData<BlogDto[]>(
    key,
    () => $fetch<BlogDto[]>('/api/blogs'),
    {
      default: () => [],
    },
  )

  const blogs = computed<BlogDto[]>(() => data.value ?? [])

  const fetchStatus = computed<FetchStatusValue>(() => {
    if (status.value === 'pending' || status.value === 'idle') {
      return FetchStatus.LOADING
    }
    if (error.value) {
      return FetchStatus.CONNECTION_ERROR
    }
    if (blogs.value.length === 0) {
      return FetchStatus.EMPTY
    }
    return FetchStatus.SUCCESS
  })

  return {
    blogs,
    fetchStatus,
    refresh,
  }
}
