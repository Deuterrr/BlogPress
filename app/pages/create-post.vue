<script setup lang="ts">
/**
 * Dashboard draft composer for approved Authors and Super Admins.
 * Saves new posts as Verified Drafts and redirects to /post for publishing.
 */
import type { TagDto } from '~~/shared/types/blog'

definePageMeta({
  layout: 'dashboard',
  middleware: 'auth',
})

const router = useRouter()

const title = ref('')
const description = ref('')
const content = ref('')
const imageUrl = ref('')
const imageFile = ref<File | null>(null)
const selectedTags = ref<string[]>([])
const isLoading = ref(false)
const formError = ref<string | null>(null)

const { data: availableTags } = await useAsyncData<TagDto[]>(
  'create-post-tags',
  () => $fetch<TagDto[]>('/api/tags'),
  { default: () => [] },
)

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

async function handleSubmit() {
  formError.value = null
  isLoading.value = true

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

    await $fetch<{ id: string }>('/api/blogs', {
      method: 'POST',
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
      fetchErr.data?.statusMessage || fetchErr.statusMessage || 'Failed to save draft.'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="max-w-3xl flex flex-col gap-6">
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div>
        <h1 class="font-serif text-[2rem] leading-tight text-(--ink)">
          Create Post
        </h1>
        <p class="mt-1 font-sans text-sm text-(--ink-muted)">
          New posts are saved as Verified Drafts in <span class="font-mono text-xs text-(--ink)">/post</span>, where you or a Super Admin can publish them.
        </p>
      </div>

      <NuxtLink
        to="/post"
        class="w-fit px-3.5 py-2 rounded-lg border border-(--rule-strong) bg-white font-sans text-xs font-medium text-(--ink) no-underline hover:border-(--navy)"
      >
        ← View Posts
      </NuxtLink>
    </div>

    <form
      class="p-6 sm:p-8 bg-(--paper-elevated) border border-(--rule) rounded-xl flex flex-col gap-5"
      @submit.prevent="handleSubmit"
    >
      <div class="flex flex-col gap-1.5">
        <label for="post-title" class="font-sans text-xs font-medium text-(--ink-muted)">
          Title
        </label>
        <input
          id="post-title"
          v-model="title"
          type="text"
          required
          maxlength="200"
          placeholder="Headline for your campus dispatch"
          class="w-full px-3.5 py-2.5 rounded-lg border border-(--rule-strong) bg-white font-sans text-sm text-(--ink) placeholder:text-(--ink-faint) focus:outline-none focus:border-(--ink)"
        >
      </div>

      <div class="flex flex-col gap-1.5">
        <label for="post-description" class="font-sans text-xs font-medium text-(--ink-muted)">
          Short Description
        </label>
        <textarea
          id="post-description"
          v-model="description"
          rows="3"
          maxlength="500"
          placeholder="Brief summary shown in feeds and search results"
          class="w-full px-3.5 py-2.5 rounded-lg border border-(--rule-strong) bg-white font-sans text-sm text-(--ink) placeholder:text-(--ink-faint) focus:outline-none focus:border-(--ink)"
        />
      </div>

      <div class="flex flex-col gap-1.5">
        <label for="post-content" class="font-sans text-xs font-medium text-(--ink-muted)">
          Full Content
        </label>
        <textarea
          id="post-content"
          v-model="content"
          required
          rows="10"
          placeholder="Write the full article..."
          class="w-full px-3.5 py-2.5 rounded-lg border border-(--rule-strong) bg-white font-sans text-sm text-(--ink) placeholder:text-(--ink-faint) focus:outline-none focus:border-(--ink)"
        />
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div class="flex flex-col gap-1.5">
          <label for="post-image-file" class="font-sans text-xs font-medium text-(--ink-muted)">
            Featured Image (Upload)
          </label>
          <input
            id="post-image-file"
            type="file"
            accept="image/png, image/jpeg, image/gif, image/webp"
            class="w-full p-2 rounded-lg border border-(--rule-strong) bg-white text-xs text-(--ink-muted)"
            @change="handleFileChange"
          >
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="post-image-url" class="font-sans text-xs font-medium text-(--ink-muted)">
            Or Cover Image URL
          </label>
          <input
            id="post-image-url"
            v-model="imageUrl"
            type="url"
            placeholder="https://..."
            class="w-full px-3.5 py-2.5 rounded-lg border border-(--rule-strong) bg-white font-sans text-sm text-(--ink) placeholder:text-(--ink-faint) focus:outline-none focus:border-(--ink)"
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
          :disabled="isLoading"
          class="px-5 py-2.5 rounded-lg bg-(--ink) text-(--paper-elevated) font-sans text-xs font-medium cursor-pointer hover:bg-(--navy) transition-colors disabled:opacity-50"
        >
          {{ isLoading ? 'Saving Draft...' : 'Save as Draft' }}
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
