<script setup lang="ts">
/**
 * Authenticated 7/5 Editorial Studio combining a live word-count and
 * reading-time writer with a sticky card preview, Cloudinary upload, and tags.
 */
import type { TagDto } from '~~/shared/types/blog'
import { estimateReadTime } from '~/utils/editorial'

const router = useRouter()
const { loggedIn } = useUserSession()

const title = ref('')
const description = ref('')
const content = ref('')
const imageUrl = ref('')
const imageFile = ref<File | null>(null)
const localFilePreviewUrl = ref('')
const selectedTags = ref<string[]>([])
const mobileTab = ref<'write' | 'preview'>('write')
const isLoading = ref(false)
const formError = ref<string | null>(null)

const { data: availableTags } = await useAsyncData<TagDto[]>(
  'create-post-tags',
  () => $fetch<TagDto[]>('/api/tags'),
  { default: () => [] },
)

const wordCount = computed(() =>
  content.value.trim().split(/\s+/).filter(Boolean).length,
)

const liveReadTime = computed(() =>
  estimateReadTime(content.value || description.value),
)

const previewImage = computed(() =>
  localFilePreviewUrl.value || imageUrl.value.trim(),
)

function handleFileChange(event: Event) {
  const target = event.target as HTMLInputElement
  imageFile.value = target.files?.[0] ?? null
}

// Manage object URL lifecycle so switching or clearing local image files
// never leaks browser memory.
watch(imageFile, (file, _prev, onCleanup) => {
  if (!import.meta.client) return
  if (!file) {
    localFilePreviewUrl.value = ''
    return
  }
  const objectUrl = URL.createObjectURL(file)
  localFilePreviewUrl.value = objectUrl
  onCleanup(() => {
    URL.revokeObjectURL(objectUrl)
  })
})

onBeforeUnmount(() => {
  if (import.meta.client && localFilePreviewUrl.value) {
    URL.revokeObjectURL(localFilePreviewUrl.value)
  }
})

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
  <div class="w-full px-6 md:px-10 py-10 lg:py-14 border-l-4 lg:border-l-8 border-l-(--gold) flex-1 flex flex-col gap-10">
    <header class="flex flex-col gap-4 border-b border-(--light-grey) pb-8">
      <nav aria-label="Breadcrumb" class="flex items-center gap-2 text-xs font-[Inter-Regular]">
        <NuxtLink to="/" class="editorial-link text-(--dark-grey) hover:text-(--dark-blue)">
          Home
        </NuxtLink>
        <span aria-hidden="true" class="text-(--gold)">/</span>
        <span class="text-(--dark-blue) font-[Inter-SemiBold]">Create Post</span>
      </nav>

      <div class="flex flex-wrap items-end justify-between gap-4">
        <div class="flex flex-col gap-1.5">
          <p class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.2em] text-red-700">
            Editorial Studio
          </p>
          <h1 class="font-[Helvetica] text-4xl sm:text-5xl leading-[1.02] tracking-[-0.03em] text-(--dark-blue)">
            Create New Post
          </h1>
        </div>

        <span
          v-if="loggedIn"
          class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--dark-grey)"
        >
          {{ wordCount }} {{ wordCount === 1 ? 'Word' : 'Words' }} · {{ liveReadTime }}
        </span>
      </div>
    </header>

    <div
      v-if="!loggedIn"
      class="max-w-2xl p-8 bg-(--light-cream) border-t-4 border-(--gold) flex flex-col items-start gap-4"
    >
      <p class="font-[Inter-Regular] text-base text-(--dark-grey)">
        You need to sign in before publishing a blog post.
      </p>
      <NuxtLink to="/login" class="editorial-btn">
        <span>Go to Login</span>
        <span class="editorial-btn-arrow" aria-hidden="true">→</span>
      </NuxtLink>
    </div>

    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      <!-- Mobile-only Write / Preview tab bar -->
      <div
        role="tablist"
        aria-label="Studio mode"
        class="lg:hidden grid grid-cols-2 border border-(--light-grey)"
      >
        <button
          type="button"
          role="tab"
          :aria-selected="mobileTab === 'write'"
          class="py-2.5 text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.16em] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
          :class="
            mobileTab === 'write'
              ? 'bg-(--dark-blue) text-(--white)'
              : 'bg-(--white) text-(--dark-grey)'
          "
          @click="mobileTab = 'write'"
        >
          Write
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="mobileTab === 'preview'"
          class="py-2.5 text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.16em] border-l border-(--light-grey) transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
          :class="
            mobileTab === 'preview'
              ? 'bg-(--dark-blue) text-(--white)'
              : 'bg-(--white) text-(--dark-grey)'
          "
          @click="mobileTab = 'preview'"
        >
          Preview
        </button>
      </div>

      <!-- Left 7-column editorial composition form -->
      <form
        class="lg:col-span-7 flex-col gap-6"
        :class="mobileTab === 'write' ? 'flex' : 'hidden lg:flex'"
        @submit.prevent="handleSubmit"
      >
        <div class="flex flex-col gap-1.5">
          <label
            for="post-title"
            class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)"
          >
            Title
          </label>
          <input
            id="post-title"
            v-model="title"
            type="text"
            required
            maxlength="200"
            placeholder="Headline for your dispatch"
            class="editorial-underline-input font-[Helvetica] text-2xl text-(--dark-blue) placeholder:text-(--dark-grey)/60"
          >
        </div>

        <div class="flex flex-col gap-1.5">
          <label
            for="post-description"
            class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)"
          >
            Short Description
          </label>
          <textarea
            id="post-description"
            v-model="description"
            rows="3"
            maxlength="500"
            placeholder="A concise summary shown on cards and search results"
            class="w-full px-3 py-3 border border-(--light-grey) bg-(--white) font-[Inter-Regular] text-(--black) focus:border-(--dark-blue) focus:outline-none focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
          />
        </div>

        <div class="flex flex-col gap-1.5">
          <div class="flex items-center justify-between">
            <label
              for="post-content"
              class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)"
            >
              Full Content
            </label>
            <span class="text-[11px] font-[Inter-Regular] uppercase tracking-[0.12em] text-(--dark-grey)">
              {{ wordCount }} words · {{ liveReadTime }}
            </span>
          </div>
          <textarea
            id="post-content"
            v-model="content"
            required
            rows="12"
            placeholder="Write the full article..."
            class="w-full px-3 py-3 border border-(--light-grey) bg-(--white) font-[Inter-Regular] text-(--black) leading-relaxed focus:border-(--dark-blue) focus:outline-none focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
          />
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="flex flex-col gap-1.5">
            <label
              for="post-image-file"
              class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)"
            >
              Featured Image (Upload)
            </label>
            <input
              id="post-image-file"
              type="file"
              accept="image/png, image/jpeg, image/gif, image/webp"
              class="w-full px-3 py-2.5 border border-(--light-grey) bg-(--white) font-[Inter-Regular] text-sm text-(--dark-grey) focus:border-(--dark-blue) focus:outline-none focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
              @change="handleFileChange"
            >
          </div>

          <div class="flex flex-col gap-1.5">
            <label
              for="post-image-url"
              class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)"
            >
              Or Cover Image URL
            </label>
            <input
              id="post-image-url"
              v-model="imageUrl"
              type="url"
              placeholder="https://..."
              class="editorial-underline-input font-[Inter-Regular] text-sm"
            >
          </div>
        </div>

        <div v-if="availableTags && availableTags.length" class="flex flex-col gap-2.5">
          <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)">
            Topics
          </span>
          <div class="flex flex-wrap gap-2.5">
            <label
              v-for="tag in availableTags"
              :key="tag.id"
              class="inline-flex items-center gap-2 px-3 py-1.5 border cursor-pointer transition-colors"
              :class="
                selectedTags.includes(tag.name)
                  ? 'bg-(--dark-blue) text-(--white) border-(--dark-blue)'
                  : 'bg-(--light-cream) text-(--dark-blue) border-(--gold) hover:border-(--dark-blue)'
              "
            >
              <input
                type="checkbox"
                :checked="selectedTags.includes(tag.name)"
                class="accent-(--dark-blue)"
                @change="toggleTag(tag.name)"
              >
              <span class="font-[Inter-SemiBold] text-[11px] uppercase tracking-[0.12em]">
                {{ tag.name }}
              </span>
            </label>
          </div>
        </div>

        <p v-if="formError" class="text-sm text-red-700 font-[Inter-Regular]">
          {{ formError }}
        </p>

        <div class="pt-2">
          <button
            type="submit"
            :disabled="isLoading"
            class="editorial-btn cursor-pointer disabled:opacity-50"
          >
            <span>{{ isLoading ? 'Publishing...' : 'Publish Dispatch' }}</span>
            <span class="editorial-btn-arrow" aria-hidden="true">→</span>
          </button>
        </div>
      </form>

      <!-- Right 5-column sticky Live Editorial Preview -->
      <aside
        aria-label="Live editorial card preview"
        class="lg:col-span-5 lg:sticky lg:top-28 lg:self-start bg-(--light-cream) border-t-2 border-(--gold) p-6 flex-col gap-5"
        :class="mobileTab === 'preview' ? 'flex' : 'hidden lg:flex'"
      >
        <div class="flex items-center justify-between border-b border-(--gold) pb-2">
          <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.18em] text-(--dark-blue)">
            Live Card Preview
          </span>
          <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)">
            {{ liveReadTime }}
          </span>
        </div>

        <div class="aspect-[16/10] w-full overflow-hidden bg-(--white)">
          <img
            v-if="previewImage"
            :src="previewImage"
            :alt="title || 'Preview cover'"
            class="w-full h-full object-cover"
          >
          <div
            v-else
            class="w-full h-full border border-(--gold) p-5 flex flex-col justify-between"
          >
            <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--dark-blue-soft)">
              {{ selectedTags[0] || 'Editorial' }}
            </span>
            <span class="font-[Helvetica] text-xl leading-tight text-(--dark-blue) line-clamp-2">
              {{ title || 'Your headline appears here' }}
            </span>
          </div>
        </div>

        <div class="flex flex-wrap gap-2">
          <span
            v-for="tag in (selectedTags.length ? selectedTags : ['Editorial'])"
            :key="tag"
            class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-blue-soft)"
          >
            {{ tag }}
          </span>
        </div>

        <h2 class="font-[Helvetica] text-2xl leading-[1.12] tracking-[-0.02em] text-(--dark-blue)">
          {{ title || 'Untitled Campus Dispatch' }}
        </h2>

        <p class="font-[Inter-Regular] text-sm leading-relaxed text-(--dark-grey) line-clamp-3">
          {{ description || content || 'Start typing your summary or article body to preview how your dispatch will appear across the archive.' }}
        </p>
      </aside>
    </div>
  </div>
</template>
