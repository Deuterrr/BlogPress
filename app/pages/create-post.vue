<script setup lang="ts">
/**
 * Dashboard draft composer for approved Authors and Super Admins.
 * Saves new posts as Verified Drafts and redirects to /post for publishing.
 */
import type { TagDto } from '~~/shared/types/blog'
import type { PostEditorPayload } from '~/components/dashboard/PostEditor.vue'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const router = useRouter()
const { user } = useAuth()

const isLoading = ref(false)
const formError = ref<string | null>(null)

const { data: availableTags } = await useAsyncData<TagDto[]>(
  'create-post-tags',
  () => $fetch<TagDto[]>('/api/tags'),
  { default: () => [] },
)

const authorLabel = computed(() => user.value?.displayName || user.value?.email || 'Campus Author')

async function handleSubmit(payload: PostEditorPayload) {
  formError.value = null
  isLoading.value = true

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

    await $fetch<{ id: string }>('/api/blogs', {
      method: 'POST',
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
      fetchErr.data?.statusMessage || fetchErr.statusMessage || 'Failed to save draft.'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="max-w-4xl flex flex-col gap-6">
    <div class="flex flex-col gap-1.5">
      <span class="font-mono text-[0.65rem] uppercase tracking-[0.18em] font-medium text-(--brass)">
        Editorial Composer
      </span>
      <h1 class="font-serif text-[2rem] leading-tight text-(--ink)">
        Create Post
      </h1>
      <p class="font-sans text-sm text-(--ink-muted)">
        Draft your dispatch and inspect the broadsheet preview before saving. New posts start as Verified Drafts in
        <span class="font-mono text-xs text-(--ink)">/post</span>.
      </p>
    </div>

    <DashboardPostEditor
      :available-tags="availableTags ?? []"
      :author-label="authorLabel"
      :organization-name="user?.organizationName"
      submit-label="Save as Draft"
      submitting-label="Saving Draft..."
      :is-submitting="isLoading"
      :error-message="formError"
      @submit="handleSubmit"
    />
  </div>
</template>
