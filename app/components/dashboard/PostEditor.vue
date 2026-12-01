<script setup lang="ts">
/**
 * Shared Warm Broadsheet post composer for /create-post and /post/[id]/edit.
 * Provides Write/Preview switching, live cover image preview, editorial metrics,
 * and strict paper-only section surfaces with white reserved for writable inputs.
 */
import type { TagDto } from '~~/shared/types/blog'
import { estimateReadingTime, formatEditorialDate } from '~/utils/editorial'

export interface PostEditorPayload {
  title: string
  description: string
  content: string
  imageUrl: string
  imageFile: File | null
  tags: string[]
}

const props = withDefaults(
  defineProps<{
    availableTags: TagDto[]
    initialTitle?: string
    initialDescription?: string
    initialContent?: string
    initialImageUrl?: string
    initialTags?: string[]
    authorLabel: string
    organizationName?: string | null
    postedAt?: string
    submitLabel: string
    submittingLabel: string
    isSubmitting: boolean
    errorMessage: string | null
    cancelTo?: string
  }>(),
  {
    initialTitle: '',
    initialDescription: '',
    initialContent: '',
    initialImageUrl: '',
    initialTags: () => [],
    organizationName: null,
    postedAt: undefined,
    cancelTo: '/post',
  },
)

const emit = defineEmits<{
  submit: [payload: PostEditorPayload]
}>()

const activeTab = ref<'write' | 'preview'>('write')

const title = ref(props.initialTitle)
const description = ref(props.initialDescription)
const content = ref(props.initialContent)
const imageUrl = ref(props.initialImageUrl)
const imageFile = ref<File | null>(null)
const selectedTags = ref<string[]>([...props.initialTags])

const fileInputRef = ref<HTMLInputElement | null>(null)
const localObjectUrl = ref<string | null>(null)
const imageLoadFailed = ref(false)

const previewImageSrc = computed(() => {
  if (localObjectUrl.value) return localObjectUrl.value
  return imageUrl.value.trim() || ''
})

const wordCount = computed(() => {
  const trimmed = content.value.trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
})

const readingTime = computed(() => estimateReadingTime(content.value))

const previewDate = computed(() =>
  formatEditorialDate(props.postedAt ?? new Date().toISOString()),
)

const isAnnouncement = computed(() =>
  selectedTags.value.some((tag) => tag.toLowerCase() === 'announcement'),
)

const contentParagraphs = computed(() => {
  const raw = content.value.trim()
  if (!raw) return []
  return raw
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
})

// Revoke previous blob URLs whenever the selected file changes or unmounts
// so repeated image swaps do not leak browser memory.
function revokeLocalPreview() {
  if (localObjectUrl.value) {
    URL.revokeObjectURL(localObjectUrl.value)
    localObjectUrl.value = null
  }
}

function handleFileChange(event: Event) {
  const target = event.target as HTMLInputElement
  const nextFile = target.files?.[0] ?? null
  revokeLocalPreview()
  imageFile.value = nextFile
  imageLoadFailed.value = false

  if (nextFile && import.meta.client) {
    localObjectUrl.value = URL.createObjectURL(nextFile)
  }
}

function clearCoverImage() {
  revokeLocalPreview()
  imageFile.value = null
  imageUrl.value = ''
  imageLoadFailed.value = false
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}

function toggleTag(tagName: string) {
  if (selectedTags.value.includes(tagName)) {
    selectedTags.value = selectedTags.value.filter((tag) => tag !== tagName)
  } else {
    selectedTags.value = [...selectedTags.value, tagName]
  }
}

function handleFormSubmit() {
  emit('submit', {
    title: title.value,
    description: description.value,
    content: content.value,
    imageUrl: imageUrl.value,
    imageFile: imageFile.value,
    tags: selectedTags.value,
  })
}

watch(imageUrl, () => {
  imageLoadFailed.value = false
})

onBeforeUnmount(() => {
  revokeLocalPreview()
})
</script>

<template>
  <div class="flex flex-col gap-5">
    <!-- Mode toggle bar + live writing stats -->
    <div class="p-3 bg-(--paper-soft) border border-(--rule) rounded-xl flex flex-wrap items-center justify-between gap-3">
      <div
        role="tablist"
        aria-label="Editor view mode"
        class="inline-flex items-center gap-1 p-1 rounded-lg bg-(--paper) border border-(--rule)"
      >
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'write'"
          class="px-3.5 py-1.5 rounded-md font-mono text-[0.68rem] uppercase tracking-[0.1em] cursor-pointer transition-colors"
          :class="
            activeTab === 'write'
              ? 'bg-(--navy) text-(--paper)'
              : 'text-(--ink-muted) hover:text-(--ink)'
          "
          @click="activeTab = 'write'"
        >
          Write
        </button>
        <button
          type="button"
          role="tab"
          :aria-selected="activeTab === 'preview'"
          class="px-3.5 py-1.5 rounded-md font-mono text-[0.68rem] uppercase tracking-[0.1em] cursor-pointer transition-colors"
          :class="
            activeTab === 'preview'
              ? 'bg-(--navy) text-(--paper)'
              : 'text-(--ink-muted) hover:text-(--ink)'
          "
          @click="activeTab = 'preview'"
        >
          Live Preview
        </button>
      </div>

      <div class="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono tabular-nums text-[0.66rem] uppercase tracking-[0.08em] text-(--ink-faint)">
        <span>{{ wordCount }} {{ wordCount === 1 ? 'word' : 'words' }}</span>
        <span aria-hidden="true">·</span>
        <span>{{ readingTime }}</span>
        <span v-if="selectedTags.length > 0" aria-hidden="true">·</span>
        <span v-if="selectedTags.length > 0">{{ selectedTags.length }} {{ selectedTags.length === 1 ? 'tag' : 'tags' }}</span>
      </div>
    </div>

    <!-- Write mode -->
    <form
      v-show="activeTab === 'write'"
      class="p-6 sm:p-8 bg-(--paper-soft) border border-(--rule) rounded-xl flex flex-col gap-5"
      @submit.prevent="handleFormSubmit"
    >
      <div class="flex flex-col gap-1.5">
        <div class="flex items-center justify-between gap-2">
          <label for="post-editor-title" class="font-mono text-[0.66rem] uppercase tracking-[0.14em] font-medium text-(--brass)">
            Title *
          </label>
          <span class="font-mono tabular-nums text-[0.64rem] text-(--ink-faint)">
            {{ title.length }} / 200
          </span>
        </div>
        <input
          id="post-editor-title"
          v-model="title"
          type="text"
          required
          maxlength="200"
          placeholder="Headline for your campus dispatch"
          class="w-full px-3.5 py-2.5 rounded-lg border border-(--rule-strong) bg-white font-sans text-sm text-(--ink) placeholder:text-(--ink-faint) focus:outline-none focus:border-(--navy) transition-colors"
        >
      </div>

      <div class="flex flex-col gap-1.5">
        <div class="flex items-center justify-between gap-2">
          <label for="post-editor-description" class="font-mono text-[0.66rem] uppercase tracking-[0.14em] font-medium text-(--brass)">
            Short Description
          </label>
          <span class="font-mono tabular-nums text-[0.64rem] text-(--ink-faint)">
            {{ description.length }} / 500
          </span>
        </div>
        <textarea
          id="post-editor-description"
          v-model="description"
          rows="3"
          maxlength="500"
          placeholder="Brief summary shown in feeds and search results"
          class="w-full px-3.5 py-2.5 rounded-lg border border-(--rule-strong) bg-white font-sans text-sm text-(--ink) placeholder:text-(--ink-faint) focus:outline-none focus:border-(--navy) transition-colors"
        />
      </div>

      <div class="flex flex-col gap-1.5">
        <div class="flex items-center justify-between gap-2">
          <label for="post-editor-content" class="font-mono text-[0.66rem] uppercase tracking-[0.14em] font-medium text-(--brass)">
            Full Content *
          </label>
          <span class="font-mono text-[0.62rem] text-(--ink-faint)">
            Separate paragraphs with a blank line
          </span>
        </div>
        <textarea
          id="post-editor-content"
          v-model="content"
          required
          rows="11"
          placeholder="Write the full article..."
          class="w-full px-3.5 py-3 rounded-lg border border-(--rule-strong) bg-white font-sans text-sm leading-relaxed text-(--ink) placeholder:text-(--ink-faint) focus:outline-none focus:border-(--navy) transition-colors"
        />
      </div>

      <!-- Cover image inputs + live thumbnail preview -->
      <div class="p-4 rounded-xl bg-(--paper) border border-(--rule) flex flex-col gap-4">
        <div class="flex items-center justify-between gap-2">
          <span class="font-mono text-[0.66rem] uppercase tracking-[0.14em] font-medium text-(--brass)">
            Cover Image
          </span>
          <button
            v-if="previewImageSrc"
            type="button"
            class="font-mono text-[0.64rem] uppercase tracking-[0.1em] text-(--crimson) hover:underline underline-offset-4 cursor-pointer"
            @click="clearCoverImage"
          >
            Remove Image
          </button>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="flex flex-col gap-1.5">
            <label for="post-editor-image-file" class="font-sans text-xs font-medium text-(--ink-muted)">
              Upload File
            </label>
            <input
              id="post-editor-image-file"
              ref="fileInputRef"
              type="file"
              accept="image/png, image/jpeg, image/gif, image/webp"
              class="w-full p-2 rounded-lg border border-(--rule-strong) bg-white text-xs text-(--ink-muted) file:mr-3 file:px-2.5 file:py-1 file:rounded file:border-0 file:bg-(--paper-soft) file:font-mono file:text-[0.65rem] file:uppercase file:tracking-[0.08em] file:text-(--ink) file:cursor-pointer"
              @change="handleFileChange"
            >
          </div>

          <div class="flex flex-col gap-1.5">
            <label for="post-editor-image-url" class="font-sans text-xs font-medium text-(--ink-muted)">
              Or Image URL
            </label>
            <input
              id="post-editor-image-url"
              v-model="imageUrl"
              type="url"
              placeholder="https://..."
              class="w-full px-3.5 py-2.5 rounded-lg border border-(--rule-strong) bg-white font-sans text-sm text-(--ink) placeholder:text-(--ink-faint) focus:outline-none focus:border-(--navy) transition-colors"
            >
          </div>
        </div>

        <div
          v-if="previewImageSrc"
          class="rounded-lg border border-(--rule) bg-(--paper-soft) overflow-hidden"
        >
          <img
            v-if="!imageLoadFailed"
            :src="previewImageSrc"
            :alt="title || 'Cover image preview'"
            class="w-full max-h-60 object-cover"
            @error="imageLoadFailed = true"
          >
          <p
            v-else
            class="p-4 font-mono text-xs text-(--crimson)"
          >
            Unable to load image preview from this URL. Check the address or upload a file instead.
          </p>
        </div>
      </div>

      <div v-if="availableTags.length > 0" class="flex flex-col gap-2">
        <span class="font-mono text-[0.66rem] uppercase tracking-[0.14em] font-medium text-(--brass)">
          Editorial Tags
        </span>
        <div class="flex flex-wrap gap-2">
          <label
            v-for="tag in availableTags"
            :key="tag.id"
            class="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border cursor-pointer transition-colors"
            :class="
              selectedTags.includes(tag.name)
                ? 'bg-(--navy) text-(--paper) border-(--navy)'
                : 'bg-(--paper) text-(--ink-muted) border-(--rule-strong) hover:border-(--navy) hover:text-(--ink)'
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

      <p
        v-if="errorMessage"
        role="alert"
        class="px-4 py-3 rounded-lg border border-(--crimson)/30 bg-(--crimson)/10 font-sans text-xs text-(--crimson)"
      >
        {{ errorMessage }}
      </p>

      <div class="pt-3 border-t border-(--rule) flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2.5">
          <button
            type="submit"
            :disabled="isSubmitting"
            class="px-5 py-2.5 rounded-lg bg-(--navy) text-(--paper) font-sans text-xs font-medium cursor-pointer hover:bg-(--ink) transition-colors disabled:opacity-50"
          >
            {{ isSubmitting ? submittingLabel : submitLabel }}
          </button>
          <button
            type="button"
            class="px-4 py-2.5 rounded-lg border border-(--rule-strong) bg-(--paper) font-sans text-xs font-medium text-(--ink) hover:border-(--navy) cursor-pointer transition-colors"
            @click="activeTab = 'preview'"
          >
            Preview Draft
          </button>
        </div>

        <NuxtLink
          :to="cancelTo"
          class="px-4 py-2.5 rounded-lg border border-(--rule-strong) bg-(--paper) font-sans text-xs font-medium text-(--ink-muted) no-underline hover:text-(--ink) hover:border-(--navy) transition-colors"
        >
          Cancel
        </NuxtLink>
      </div>
    </form>

    <!-- Live Broadsheet Preview mode -->
    <section
      v-show="activeTab === 'preview'"
      aria-label="Live creation preview"
      class="p-6 sm:p-10 bg-(--paper-soft) border border-(--rule) rounded-xl flex flex-col gap-8"
    >
      <div class="pb-4 border-b border-(--rule) flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-2">
          <span class="w-1.5 h-1.5 rounded-full bg-(--brass)" aria-hidden="true" />
          <span class="font-mono text-[0.66rem] uppercase tracking-[0.16em] font-medium text-(--brass)">
            Broadsheet Reader Preview
          </span>
        </div>
        <button
          type="button"
          class="px-3.5 py-1.5 rounded-lg border border-(--rule-strong) bg-(--paper) font-mono text-[0.66rem] uppercase tracking-[0.1em] text-(--ink) hover:border-(--navy) cursor-pointer transition-colors"
          @click="activeTab = 'write'"
        >
          ← Return to Editor
        </button>
      </div>

      <article class="max-w-3xl flex flex-col gap-7">
        <header class="flex flex-col gap-4">
          <div v-if="selectedTags.length > 0" class="flex flex-wrap items-center gap-2">
            <span
              v-for="tag in selectedTags"
              :key="tag"
              class="inline-flex items-center gap-1.5 px-2.5 py-1 border border-(--brass)/50 bg-(--paper) font-mono text-[0.66rem] uppercase tracking-[0.12em] font-medium text-(--brass)"
            >
              <span
                v-if="tag.toLowerCase() === 'announcement'"
                class="w-1.5 h-1.5 rounded-full bg-(--brass)"
                aria-hidden="true"
              />
              {{ tag }}
            </span>
          </div>

          <h2
            class="font-serif text-[2.1rem] sm:text-[2.8rem] leading-[1.08] tracking-[-0.02em]"
            :class="title.trim() ? 'text-(--ink)' : 'text-(--ink-faint) italic'"
          >
            {{ title.trim() || 'Untitled Campus Dispatch' }}
          </h2>

          <p
            v-if="description.trim()"
            class="font-sans text-base sm:text-lg leading-[1.65] text-(--ink-muted)"
          >
            {{ description.trim() }}
          </p>

          <div class="py-3.5 border-y border-(--rule-strong) flex flex-wrap items-center gap-x-3 gap-y-1 font-mono tabular-nums text-[0.68rem] uppercase tracking-[0.08em] text-(--ink-faint)">
            <span class="inline-flex items-center gap-2 text-(--ink)">
              <span
                v-if="isAnnouncement"
                class="w-1.5 h-1.5 rounded-full bg-(--brass)"
                aria-hidden="true"
              />
              {{ authorLabel }}
            </span>
            <span v-if="organizationName">· {{ organizationName }}</span>
            <span v-if="previewDate" aria-hidden="true">·</span>
            <span v-if="previewDate">{{ previewDate }}</span>
            <span aria-hidden="true">·</span>
            <span>{{ readingTime }}</span>
          </div>
        </header>

        <figure
          v-if="previewImageSrc && !imageLoadFailed"
          class="w-full overflow-hidden border border-(--rule-strong) bg-(--paper)"
        >
          <img
            :src="previewImageSrc"
            :alt="title || 'Article cover preview'"
            class="w-full max-h-[420px] object-cover"
          >
        </figure>

        <div
          v-if="contentParagraphs.length > 0"
          class="max-w-[65ch] flex flex-col gap-5 font-sans text-[1rem] sm:text-[1.05rem] leading-[1.82] text-(--ink)"
        >
          <p
            v-for="(paragraph, idx) in contentParagraphs"
            :key="idx"
            class="whitespace-pre-line"
          >
            {{ paragraph }}
          </p>
        </div>

        <p
          v-else
          class="font-sans text-sm italic text-(--ink-faint)"
        >
          Start writing in the editor to see your formatted paragraphs here.
        </p>
      </article>

      <div class="pt-4 border-t border-(--rule) flex flex-wrap items-center justify-between gap-3">
        <p
          v-if="errorMessage"
          role="alert"
          class="font-sans text-xs text-(--crimson)"
        >
          {{ errorMessage }}
        </p>
        <div class="flex items-center gap-2.5 ml-auto">
          <button
            type="button"
            class="px-4 py-2 rounded-lg border border-(--rule-strong) bg-(--paper) font-sans text-xs font-medium text-(--ink) hover:border-(--navy) cursor-pointer transition-colors"
            @click="activeTab = 'write'"
          >
            Continue Editing
          </button>
          <button
            type="button"
            :disabled="isSubmitting || !title.trim() || !content.trim()"
            class="px-5 py-2 rounded-lg bg-(--navy) text-(--paper) font-sans text-xs font-medium cursor-pointer hover:bg-(--ink) transition-colors disabled:opacity-50"
            @click="handleFormSubmit"
          >
            {{ isSubmitting ? submittingLabel : submitLabel }}
          </button>
        </div>
      </div>
    </section>
  </div>
</template>
