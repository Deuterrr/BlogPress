<script setup lang="ts">
/** Single article reading view with author-only soft-delete controls. */
import type { BlogDto } from '~~/shared/types/blog'
import * as fontStyles from '~/utils/fontStyles'

const route = useRoute()
const router = useRouter()
const { user } = useUserSession()

const blogId = computed(() => String(route.params.id ?? ''))

const { data: blog, status, error } = await useAsyncData<BlogDto>(
  () => `blog-${blogId.value}`,
  () => $fetch<BlogDto>(`/api/blogs/${blogId.value}`),
)

const isAuthor = computed(() =>
  Boolean(user.value?.id && blog.value?.author.id === user.value.id),
)

const isDeleting = ref(false)
const deleteError = ref<string | null>(null)

const formattedDate = computed(() => {
  if (!blog.value?.timestamps.postedAt) return ''
  return new Date(blog.value.timestamps.postedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
})

async function handleDelete() {
  if (!blog.value || isDeleting.value) return
  isDeleting.value = true
  deleteError.value = null
  try {
    await $fetch(`/api/blogs/${blog.value.id}`, { method: 'DELETE' })
    await router.push('/blogs')
  } catch {
    deleteError.value = 'Unable to delete this post. Please try again.'
  } finally {
    isDeleting.value = false
  }
}
</script>

<template>
  <article class="max-w-4xl w-full mx-auto px-6 sm:px-12 py-12 flex flex-col gap-8">
    <NuxtLink
      to="/blogs"
      :class="[fontStyles.navText, 'text-(--dark-blue-soft) hover:underline w-fit']"
    >
      ← Back to All Blogs
    </NuxtLink>

    <div v-if="status === 'pending'" class="animate-pulse text-(--dark-grey) py-12">
      Loading article...
    </div>

    <div v-else-if="error || !blog" class="py-12 flex flex-col gap-4">
      <h1 :class="[fontStyles.bodyTitle, 'text-(--dark-blue)']">
        Article Not Found
      </h1>
      <p :class="[fontStyles.bodyText, 'text-(--dark-grey)']">
        This post may have been removed or the link is invalid.
      </p>
    </div>

    <template v-else>
      <header class="flex flex-col gap-4 border-b-2 border-(--light-grey) pb-6">
        <div v-if="blog.tags.length" class="flex flex-wrap gap-2">
          <span
            v-for="tag in blog.tags"
            :key="tag"
            class="px-3 py-1 bg-(--light-cream) text-(--dark-blue-soft) font-[Inter-SemiBold] text-sm tracking-wide uppercase"
          >
            {{ tag }}
          </span>
        </div>

        <h1 :class="[fontStyles.pageTitle, 'text-(--black)']">
          {{ blog.title }}
        </h1>

        <p v-if="blog.description" :class="[fontStyles.bodyText, 'text-(--dark-grey)']">
          {{ blog.description }}
        </p>

        <div class="flex flex-wrap items-center justify-between gap-4 pt-2">
          <p :class="[fontStyles.caption, 'text-(--dark-grey)']">
            By {{ blog.author.displayName || blog.author.email }}
            <span v-if="formattedDate"> · {{ formattedDate }}</span>
          </p>

          <button
            v-if="isAuthor"
            type="button"
            :disabled="isDeleting"
            class="px-4 py-2 border border-red-700 text-red-700 font-[Inter-SemiBold] text-sm cursor-pointer hover:bg-red-700 hover:text-(--white) transition-colors disabled:opacity-50"
            @click="handleDelete"
          >
            {{ isDeleting ? 'Deleting...' : 'Delete Post' }}
          </button>
        </div>

        <p v-if="deleteError" class="text-red-700 text-sm font-[Inter-Regular]">
          {{ deleteError }}
        </p>
      </header>

      <div v-if="blog.image" class="w-full max-h-[480px] overflow-hidden bg-gray-200">
        <img
          :src="blog.image"
          :alt="blog.title"
          class="w-full h-full object-cover"
        >
      </div>

      <div :class="[fontStyles.bodyText, 'whitespace-pre-line text-(--black) leading-relaxed']">
        {{ blog.content }}
      </div>
    </template>
  </article>
</template>
