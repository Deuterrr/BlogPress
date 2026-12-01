<script setup lang="ts">
/**
 * Dashboard post editor for updating an existing draft or published article.
 * Enforces ownership or Super Admin permissions via /api/blogs/[id].
 */
import type { BlogDto, TagDto } from '~~/shared/types/blog'
import type { PostEditorPayload } from '~/components/dashboard/PostEditor.vue'
import { formatEditorialDate } from '~/utils/editorial'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const route = useRoute()
const router = useRouter()
const requestFetch = useRequestFetch()

const postId = computed(() => String(route.params.id ?? ''))

const { data: post, error: loadError } = await useAsyncData<BlogDto>(
  () => `edit-post-${postId.value}`,
  () => requestFetch<BlogDto>(`/api/blogs/${postId.value}`),
)

const { data: availableTags } = await useAsyncData<TagDto[]>(
  'edit-post-tags',
  () => $fetch<TagDto[]>('/api/tags'),
  { default: () => [] },
)

const isSaving = ref(false)
const formError = ref<string | null>(null)

async function handleSave(payload: PostEditorPayload) {
  formError.value = null
  isSaving.value = true

  try {
    let finalImageUrl = payload.imageUrl.trim()

    if (payload.imageFile) {
      const formData = new FormData()
      formData.append('image', payload.imageFile)
      const uploadRes = await $fetch<{ secure_url: string }>('/api/upload-image', {
        method: 'POST',
        body: formData,
      })
      finalImageUrl = uploadRes.secure_url
    }

    await $fetch(`/api/blogs/${postId.value}`, {
      method: 'PUT',
      body: {
        title: payload.title,
        description: payload.description,
        content: payload.content,
        image: finalImageUrl,
        tags: payload.tags,
      },
    })

    await router.push('/post')
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string }
    formError.value =
      fetchErr.data?.statusMessage || fetchErr.statusMessage || 'Failed to save changes.'
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <div class="max-w-4xl flex flex-col gap-6">
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div class="flex flex-col gap-1.5">
        <span class="font-mono text-[0.65rem] uppercase tracking-[0.18em] font-medium text-(--brass)">
          Editorial Revision
        </span>
        <h1 class="font-serif text-[2rem] leading-tight text-(--ink)">
          Edit Post
        </h1>
        <p class="font-sans text-sm text-(--ink-muted)">
          Revise copy, imagery, or editorial tags and verify changes in Live Preview.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-2 shrink-0">
        <NuxtLink
          v-if="post"
          :to="`/blogs/${post.id}`"
          class="px-3.5 py-2 rounded-lg border border-(--rule-strong) bg-(--paper-soft) font-mono text-[0.68rem] uppercase tracking-[0.1em] text-(--navy) no-underline hover:border-(--navy) transition-colors"
        >
          {{ post.status === 'draft' ? 'Open Draft Preview ↗' : 'View Live Post ↗' }}
        </NuxtLink>
        <NuxtLink
          to="/post"
          class="px-3.5 py-2 rounded-lg border border-(--rule-strong) bg-(--paper) font-sans text-xs font-medium text-(--ink) no-underline hover:border-(--navy) transition-colors"
        >
          ← Back to Posts
        </NuxtLink>
      </div>
    </div>

    <div
      v-if="loadError || !post"
      class="p-6 bg-(--paper-soft) border border-(--rule) rounded-xl flex flex-col gap-3"
    >
      <p class="font-sans text-sm text-(--crimson)">
        This post could not be loaded or you do not have access to edit it.
      </p>
      <NuxtLink
        to="/post"
        class="w-fit px-4 py-2 rounded-lg bg-(--navy) text-(--paper) font-sans text-xs font-medium no-underline hover:bg-(--ink) transition-colors"
      >
        Return to Posts
      </NuxtLink>
    </div>

    <template v-else>
      <!-- Current record metadata bar -->
      <div class="px-4 py-3 bg-(--paper-soft) border border-(--rule) rounded-xl flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <span
            class="px-2 py-0.5 rounded font-mono text-[0.62rem] uppercase tracking-[0.08em]"
            :class="
              post.status === 'published'
                ? 'bg-(--brass)/15 text-(--brass) border border-(--brass)/50 font-medium'
                : 'bg-(--paper) text-(--ink-muted) border border-(--rule-strong)'
            "
          >
            {{ post.status }}
          </span>
          <span
            class="px-2 py-0.5 rounded font-mono text-[0.62rem] uppercase tracking-[0.08em]"
            :class="
              post.isVerified
                ? 'border border-(--brass)/60 text-(--brass) font-medium'
                : 'bg-(--paper) text-(--ink-faint) border border-(--rule-strong)'
            "
          >
            {{ post.isVerified ? 'Verified' : 'Unverified' }}
          </span>
          <span class="font-mono text-[0.62rem] uppercase tracking-[0.1em] font-medium text-(--brass)">
            {{ post.source }}
          </span>
        </div>

        <span class="font-mono text-[0.65rem] uppercase tracking-[0.08em] text-(--ink-faint)">
          Last edited {{ formatEditorialDate(post.timestamps.editedAt) }}
        </span>
      </div>

      <DashboardPostEditor
        :available-tags="availableTags ?? []"
        :initial-title="post.title"
        :initial-description="post.description"
        :initial-content="post.content"
        :initial-image-url="post.image"
        :initial-tags="post.tags"
        :author-label="post.author.displayName || post.author.email"
        :organization-name="post.author.organizationName"
        :posted-at="post.timestamps.postedAt"
        submit-label="Save Changes"
        submitting-label="Saving..."
        :is-submitting="isSaving"
        :error-message="formError"
        @submit="handleSave"
      />
    </template>
  </div>
</template>
