<script setup lang="ts">
/** Authenticated blog authoring page with optional Cloudinary cover upload and tag selection. */
import type { TagDto } from '~~/shared/types/blog'
import * as fontStyles from '~/utils/fontStyles'

const router = useRouter()
const { loggedIn } = useUserSession()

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
  if (!loggedIn.value) {
    await router.push('/login')
    return
  }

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

    const created = await $fetch<{ id: string }>('/api/blogs', {
      method: 'POST',
      body: {
        title: title.value,
        description: description.value,
        content: content.value,
        image: finalImageUrl,
        tags: selectedTags.value,
      },
    })

    await router.push(`/blogs/${created.id}`)
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string }
    formError.value =
      fetchErr.data?.statusMessage || fetchErr.statusMessage || 'Failed to publish post.'
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="w-full max-w-2xl mx-auto px-6 py-12 flex flex-col gap-6">
    <div class="flex flex-col gap-2">
      <p :class="fontStyles.bodyHeader">
        EDITOR
      </p>
      <h1 :class="[fontStyles.bodyTitle, 'text-(--dark-blue)']">
        Create New Post
      </h1>
    </div>

    <div
      v-if="!loggedIn"
      class="p-6 bg-(--light-cream) border-l-4 border-(--gold) flex flex-col gap-3"
    >
      <p :class="fontStyles.bodyText">
        You need to sign in before publishing a blog post.
      </p>
      <NuxtLink
        to="/login"
        class="w-fit px-5 py-2.5 bg-(--dark-blue) text-(--white) font-[Inter-SemiBold] no-underline"
      >
        Go to Login
      </NuxtLink>
    </div>

    <form v-else class="flex flex-col gap-5" @submit.prevent="handleSubmit">
      <div class="flex flex-col gap-1.5">
        <label for="post-title" :class="fontStyles.bodyTextBold">Title</label>
        <input
          id="post-title"
          v-model="title"
          type="text"
          required
          maxlength="200"
          class="w-full p-3 border-2 border-(--light-grey) focus:outline-none focus:border-(--dark-blue-soft)"
        >
      </div>

      <div class="flex flex-col gap-1.5">
        <label for="post-description" :class="fontStyles.bodyTextBold">Short Description</label>
        <textarea
          id="post-description"
          v-model="description"
          rows="3"
          maxlength="500"
          class="w-full p-3 border-2 border-(--light-grey) focus:outline-none focus:border-(--dark-blue-soft)"
        />
      </div>

      <div class="flex flex-col gap-1.5">
        <label for="post-content" :class="fontStyles.bodyTextBold">Full Content</label>
        <textarea
          id="post-content"
          v-model="content"
          required
          rows="10"
          class="w-full p-3 border-2 border-(--light-grey) focus:outline-none focus:border-(--dark-blue-soft)"
        />
      </div>

      <div class="flex flex-col gap-1.5">
        <label for="post-image-file" :class="fontStyles.bodyTextBold">Featured Image (Upload)</label>
        <input
          id="post-image-file"
          type="file"
          accept="image/png, image/jpeg, image/gif, image/webp"
          class="w-full p-2 border-2 border-(--light-grey)"
          @change="handleFileChange"
        >
      </div>

      <div class="flex flex-col gap-1.5">
        <label for="post-image-url" :class="fontStyles.bodyTextBold">Or Cover Image URL</label>
        <input
          id="post-image-url"
          v-model="imageUrl"
          type="url"
          placeholder="https://..."
          class="w-full p-3 border-2 border-(--light-grey) focus:outline-none focus:border-(--dark-blue-soft)"
        >
      </div>

      <div v-if="availableTags && availableTags.length" class="flex flex-col gap-2">
        <span :class="fontStyles.bodyTextBold">Tags</span>
        <div class="flex flex-wrap gap-3">
          <label
            v-for="tag in availableTags"
            :key="tag.id"
            class="inline-flex items-center gap-2 px-3 py-1.5 bg-(--light-cream) border border-(--gold) cursor-pointer"
          >
            <input
              type="checkbox"
              :checked="selectedTags.includes(tag.name)"
              @change="toggleTag(tag.name)"
            >
            <span class="font-[Inter-Regular] text-sm">{{ tag.name }}</span>
          </label>
        </div>
      </div>

      <p v-if="formError" class="text-red-700 font-[Inter-Regular]">
        {{ formError }}
      </p>

      <button
        type="submit"
        :disabled="isLoading"
        class="w-fit px-6 py-3 bg-(--dark-blue) text-(--white) font-[Inter-SemiBold] cursor-pointer hover:bg-(--dark-blue-soft) transition-colors disabled:opacity-50"
      >
        {{ isLoading ? 'Publishing...' : 'Publish' }}
      </button>
    </form>
  </div>
</template>
