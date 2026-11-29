<script setup lang="ts">
/**
 * Dashboard post editor for updating an existing draft or published article.
 * Enforces ownership or Super Admin permissions via /api/blogs/[id].
 */
import type { BlogDto, TagDto } from '~~/shared/types/blog'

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

const title = ref(post.value?.title ?? '')
const description = ref(post.value?.description ?? '')
const content = ref(post.value?.content ?? '')
const imageUrl = ref(post.value?.image ?? '')
const imageFile = ref<File | null>(null)
const selectedTags = ref<string[]>([...(post.value?.tags ?? [])])

const isSaving = ref(false)
const formError = ref<string | null>(null)

function handleFileChange(event: Event) {
  const target = event.target as HTMLInputElement
  imageFile.value = target.files?.[0] ?? null
}

function toggleTag(tagName: string) {
  if (selectedTags.value.includes(tagName)) {
    selectedTags.value = selectedTags.value.filter((t) => t !== tagName)
  } else {
    selectedTags.value = [...selectedTags.value, tagName]
  }
}

async function handleSave() {
  formError.value = null
  isSaving.value = true

  try {
    let finalImageUrl = imageUrl.value.trim()

    if (imageFile.value) {
      const formData = new FormData()
      formData.append('image', imageFile.value)
      const uploadRes = await $fetch<{ secure_url: string }>('/api/upload-image', {
        method: 'POST',
        body: formData,
      })
      finalImageUrl = uploadRes.secure_url
    }

    await $fetch(`/api/blogs/${postId.value}`, {
      method: 'PUT',
      body: {
        title: title.value,
        description: description.value,
        content: content.value,
        image: finalImageUrl,
        tags: selectedTags.value,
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
  <div class="max-w-3xl flex flex-col gap-6">
    <div class="flex items-center justify-between gap-4">
      <div>
        <h1 class="font-serif text-[2rem] leading-tight text-(--ink)">
          Edit Post
        </h1>
        <p class="mt-1 font-sans text-sm text-(--ink-muted)">
          Update article details, cover imagery, or editorial tags.
        </p>
      </div>

      <NuxtLink
        to="/post"
        class="px-3.5 py-2 rounded-lg border border-(--rule-strong) bg-white font-sans text-xs font-medium text-(--ink) no-underline hover:border-(--navy)"
      >
        ← Back to Posts
      </NuxtLink>
    </div>

    <div
      v-if="loadError || !post"
      class="p-6 bg-(--paper-elevated) border border-(--rule) rounded-xl flex flex-col gap-3"
    >
      <p class="font-sans text-sm text-(--crimson)">
        This post could not be loaded or you do not have access to edit it.
      </p>
      <NuxtLink
        to="/post"
        class="w-fit px-4 py-2 rounded-lg bg-(--ink) text-(--paper-elevated) font-sans text-xs font-medium no-underline"
      >
        Return to Posts
      </NuxtLink>
    </div>

    <form
      v-else
      class="p-6 sm:p-8 bg-(--paper-elevated) border border-(--rule) rounded-xl flex flex-col gap-5"
      @submit.prevent="handleSave"
    >
      <div class="flex flex-col gap-1.5">
        <label for="edit-title" class="font-sans text-xs font-medium text-(--ink-muted)">
          Title
        </label>
        <input
          id="edit-title"
          v-model="title"
          type="text"
          required
          maxlength="200"
          class="w-full px-3.5 py-2.5 rounded-lg border border-(--rule-strong) bg-white font-sans text-sm text-(--ink) focus:outline-none focus:border-(--ink)"
        >
      </div>

      <div class="flex flex-col gap-1.5">
        <label for="edit-description" class="font-sans text-xs font-medium text-(--ink-muted)">
          Short Description
        </label>
        <textarea
          id="edit-description"
          v-model="description"
          rows="3"
          maxlength="500"
          class="w-full px-3.5 py-2.5 rounded-lg border border-(--rule-strong) bg-white font-sans text-sm text-(--ink) focus:outline-none focus:border-(--ink)"
        />
      </div>

      <div class="flex flex-col gap-1.5">
        <label for="edit-content" class="font-sans text-xs font-medium text-(--ink-muted)">
          Full Content
        </label>
        <textarea
          id="edit-content"
          v-model="content"
          required
          rows="10"
          class="w-full px-3.5 py-2.5 rounded-lg border border-(--rule-strong) bg-white font-sans text-sm text-(--ink) focus:outline-none focus:border-(--ink)"
        />
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="flex flex-col gap-1.5">
          <label for="edit-image-file" class="font-sans text-xs font-medium text-(--ink-muted)">
            Replace Cover Image (Upload)
          </label>
          <input
            id="edit-image-file"
            type="file"
            accept="image/png, image/jpeg, image/gif, image/webp"
            class="w-full p-2 rounded-lg border border-(--rule-strong) bg-white text-xs text-(--ink-muted)"
            @change="handleFileChange"
          >
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="edit-image-url" class="font-sans text-xs font-medium text-(--ink-muted)">
            Or Cover Image URL
          </label>
          <input
            id="edit-image-url"
            v-model="imageUrl"
            type="url"
            placeholder="https://..."
            class="w-full px-3.5 py-2.5 rounded-lg border border-(--rule-strong) bg-white font-sans text-sm text-(--ink) focus:outline-none focus:border-(--ink)"
          >
        </div>
      </div>

      <div v-if="availableTags && availableTags.length" class="flex flex-col gap-2">
        <span class="font-sans text-xs font-medium text-(--ink-muted)">Tags</span>
        <div class="flex flex-wrap gap-2">
          <label
            v-for="tag in availableTags"
            :key="tag.id"
            class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border cursor-pointer transition-colors"
            :class="
              selectedTags.includes(tag.name)
                ? 'bg-(--navy) text-(--paper) border-(--navy)'
                : 'bg-(--paper) text-(--ink-muted) border-(--rule-strong)'
            "
          >
            <input
              type="checkbox"
              class="sr-only"
              :checked="selectedTags.includes(tag.name)"
              @change="toggleTag(tag.name)"
            >
            <span class="font-mono text-[0.68rem] uppercase tracking-[0.08em]">
              {{ tag.name }}
            </span>
          </label>
        </div>
      </div>

      <p v-if="formError" role="alert" class="font-sans text-xs text-(--crimson)">
        {{ formError }}
      </p>

      <div class="pt-2 flex items-center gap-3">
        <button
          type="submit"
          :disabled="isSaving"
          class="px-5 py-2.5 rounded-lg bg-(--ink) text-(--paper-elevated) font-sans text-xs font-medium cursor-pointer hover:bg-(--navy) transition-colors disabled:opacity-50"
        >
          {{ isSaving ? 'Saving...' : 'Save Changes' }}
        </button>
        <NuxtLink
          to="/post"
          class="px-4 py-2.5 rounded-lg border border-(--rule-strong) font-sans text-xs font-medium text-(--ink-muted) no-underline hover:text-(--ink)"
        >
          Cancel
        </NuxtLink>
      </div>
    </form>
  </div>
</template>
