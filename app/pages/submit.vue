<script setup lang="ts">
/**
 * Unauthenticated guest viewer submission page at /submit.
 * Saves posts as unverified drafts and dispatches an email verification link.
 */
import type { TagDto, ViewerPostSubmitResponseDto } from '~~/shared/types/blog'
import { pageContainer } from '~/utils/layout'

const submitterName = ref('')
const submitterEmail = ref('')
const submitterOrg = ref('')
const website = ref('') // Honeypot trap kept hidden from human contributors

const title = ref('')
const description = ref('')
const content = ref('')
const imageUrl = ref('')
const imageFile = ref<File | null>(null)
const selectedTags = ref<string[]>([])

const isSubmitting = ref(false)
const formError = ref<string | null>(null)
const submittedResult = ref<ViewerPostSubmitResponseDto | null>(null)

const isResending = ref(false)
const resendMessage = ref<string | null>(null)
const resendError = ref<string | null>(null)

const { data: availableTags } = await useAsyncData<TagDto[]>(
  'submit-post-tags',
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

function resetForm() {
  submitterName.value = ''
  submitterEmail.value = ''
  submitterOrg.value = ''
  website.value = ''
  title.value = ''
  description.value = ''
  content.value = ''
  imageUrl.value = ''
  imageFile.value = null
  selectedTags.value = []
  formError.value = null
  resendMessage.value = null
  resendError.value = null
  submittedResult.value = null
}

async function handleSubmit() {
  formError.value = null
  isSubmitting.value = true

  try {
    let finalImageUrl = imageUrl.value.trim()

    if (imageFile.value) {
      const formData = new FormData()
      formData.append('image', imageFile.value)
      const uploadRes = await $fetch<{ secure_url: string }>('/api/viewer/upload-image', {
        method: 'POST',
        body: formData,
      })
      finalImageUrl = uploadRes.secure_url
    }

    submittedResult.value = await $fetch<ViewerPostSubmitResponseDto>('/api/viewer/posts', {
      method: 'POST',
      body: {
        submitterName: submitterName.value,
        submitterEmail: submitterEmail.value,
        submitterOrg: submitterOrg.value,
        title: title.value,
        description: description.value,
        content: content.value,
        image: finalImageUrl,
        tags: selectedTags.value,
        website: website.value,
      },
    })
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string }
    formError.value =
      fetchErr.data?.statusMessage || fetchErr.statusMessage || 'Failed to submit your post.'
  } finally {
    isSubmitting.value = false
  }
}

async function handleResend() {
  if (!submittedResult.value || isResending.value) return
  isResending.value = true
  resendMessage.value = null
  resendError.value = null

  try {
    const res = await $fetch<ViewerPostSubmitResponseDto>('/api/viewer/resend-verification', {
      method: 'POST',
      body: {
        postId: submittedResult.value.id,
        email: submittedResult.value.email,
      },
    })
    submittedResult.value = res
    resendMessage.value = res.message
  } catch (err: unknown) {
    const fetchErr = err as { data?: { statusMessage?: string }; statusMessage?: string }
    resendError.value =
      fetchErr.data?.statusMessage || fetchErr.statusMessage || 'Unable to resend verification email.'
  } finally {
    isResending.value = false
  }
}
</script>

<template>
  <div :class="[pageContainer, 'pt-0 pb-12 sm:pb-16 flex flex-col gap-10']">
    <header class="broadsheet-rule-bottom flex flex-col gap-4 pt-8 sm:pt-10 lg:pt-12 pb-8">
      <span class="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-(--ink-faint)">
        Community Dispatch · No Account Required
      </span>
      <h1 class="font-sans font-light text-[2.3rem] sm:text-[3.2rem] lg:text-[3.8rem] leading-[1.06] tracking-[-0.03em] text-(--ink) max-w-4xl">
        Submit a <span class="font-serif italic font-normal text-(--navy)">Dispatch</span>
      </h1>
      <p class="font-sans text-[1rem] leading-[1.7] text-(--ink-muted) max-w-2xl">
        Share campus announcements, club stories, or open notes without registering. Confirm your email address after submitting so our Super Admin team can verify and publish your article.
      </p>
      <p class="font-sans text-xs text-(--ink-faint)">
        Have a <span class="font-mono text-(--ink)">@student.president.ac.id</span> or
        <span class="font-mono text-(--ink)">@president.ac.id</span> email?
        <NuxtLink to="/register" class="text-(--navy) underline underline-offset-4 hover:text-(--ink)">
          Apply as a regular Author
        </NuxtLink>
        for direct dashboard drafting.
      </p>
    </header>

    <!-- Confirmation state after post submission -->
    <section
      v-if="submittedResult"
      class="max-w-2xl p-6 sm:p-8 bg-(--paper-elevated) border border-(--rule-strong) flex flex-col gap-5"
    >
      <div class="flex items-center gap-3">
        <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-(--navy) text-(--paper) text-sm font-medium">
          ✓
        </span>
        <div>
          <p class="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-(--ink-faint)">
            Step 2 of 2 · Email Confirmation
          </p>
          <h2 class="font-serif text-2xl text-(--ink)">
            Verify your email to queue publication
          </h2>
        </div>
      </div>

      <p class="font-sans text-sm leading-relaxed text-(--ink-muted)">
        {{ submittedResult.message }}
      </p>

      <div class="p-4 bg-(--paper-soft) border border-(--rule) font-sans text-xs sm:text-sm text-(--ink)">
        Verification link sent to
        <strong class="font-mono font-medium">{{ submittedResult.email }}</strong>
        <span class="text-(--ink-faint)"> ({{ submittedResult.deliveryMode }})</span>
      </div>

      <!-- Local dev helper when Resend API key is intentionally omitted -->
      <div
        v-if="submittedResult.devVerifyUrl"
        class="p-4 bg-amber-50 border border-amber-400/60 flex flex-col gap-2"
      >
        <span class="font-mono text-[0.65rem] uppercase tracking-[0.12em] text-amber-900">
          Local Dev Console Fallback
        </span>
        <p class="font-sans text-xs text-amber-900">
          RESEND_API_KEY is not configured, so you can verify immediately via this link:
        </p>
        <a
          :href="submittedResult.devVerifyUrl"
          class="font-mono text-xs text-(--navy) underline break-all"
        >
          {{ submittedResult.devVerifyUrl }}
        </a>
      </div>

      <p v-if="resendMessage" role="status" class="font-sans text-xs text-emerald-800">
        {{ resendMessage }}
      </p>
      <p v-if="resendError" role="alert" class="font-sans text-xs text-(--crimson)">
        {{ resendError }}
      </p>

      <div class="pt-2 flex flex-wrap items-center gap-3">
        <button
          type="button"
          :disabled="isResending"
          class="px-4 py-2.5 border border-(--rule-strong) bg-white font-mono text-[0.7rem] uppercase tracking-[0.1em] text-(--ink) hover:border-(--navy) cursor-pointer disabled:opacity-50"
          @click="handleResend"
        >
          {{ isResending ? 'Sending...' : 'Resend Verification Email' }}
        </button>

        <button
          type="button"
          class="px-4 py-2.5 bg-(--navy) text-(--paper) font-mono text-[0.7rem] uppercase tracking-[0.1em] cursor-pointer hover:bg-(--navy-soft)"
          @click="resetForm"
        >
          Submit Another
        </button>

        <NuxtLink
          to="/blogs"
          class="px-4 py-2.5 font-mono text-[0.7rem] uppercase tracking-[0.1em] text-(--ink-muted) hover:text-(--ink) no-underline"
        >
          Browse Archive →
        </NuxtLink>
      </div>
    </section>

    <!-- Guest submission form -->
    <form
      v-else
      class="max-w-3xl flex flex-col gap-8"
      @submit.prevent="handleSubmit"
    >
      <!-- Honeypot field -->
      <input
        v-model="website"
        type="text"
        name="website"
        tabindex="-1"
        autocomplete="off"
        aria-hidden="true"
        class="hidden"
      >

      <fieldset class="p-6 bg-(--paper-elevated) border border-(--rule) flex flex-col gap-4">
        <legend class="px-2 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-(--navy)">
          01 · Your Details
        </legend>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="flex flex-col gap-1.5">
            <label for="viewer-name" class="font-sans text-xs font-medium text-(--ink-muted)">
              Full Name *
            </label>
            <input
              id="viewer-name"
              v-model="submitterName"
              type="text"
              required
              minlength="2"
              maxlength="80"
              placeholder="Your name"
              class="w-full px-3.5 py-2.5 border border-(--rule-strong) bg-white font-sans text-sm text-(--ink) focus:outline-none focus:border-(--navy)"
            >
          </div>

          <div class="flex flex-col gap-1.5">
            <label for="viewer-email" class="font-sans text-xs font-medium text-(--ink-muted)">
              Email for Verification *
            </label>
            <input
              id="viewer-email"
              v-model="submitterEmail"
              type="email"
              required
              placeholder="you@example.com"
              class="w-full px-3.5 py-2.5 border border-(--rule-strong) bg-white font-sans text-sm text-(--ink) focus:outline-none focus:border-(--navy)"
            >
          </div>
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="viewer-org" class="font-sans text-xs font-medium text-(--ink-muted)">
            Organization / Affiliation (Optional)
          </label>
          <input
            id="viewer-org"
            v-model="submitterOrg"
            type="text"
            maxlength="120"
            placeholder="Club, community, or study program"
            class="w-full px-3.5 py-2.5 border border-(--rule-strong) bg-white font-sans text-sm text-(--ink) focus:outline-none focus:border-(--navy)"
          >
        </div>
      </fieldset>

      <fieldset class="p-6 bg-(--paper-elevated) border border-(--rule) flex flex-col gap-4">
        <legend class="px-2 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-(--navy)">
          02 · Article Content
        </legend>

        <div class="flex flex-col gap-1.5">
          <label for="viewer-title" class="font-sans text-xs font-medium text-(--ink-muted)">
            Title *
          </label>
          <input
            id="viewer-title"
            v-model="title"
            type="text"
            required
            maxlength="200"
            placeholder="Headline for your submission"
            class="w-full px-3.5 py-2.5 border border-(--rule-strong) bg-white font-sans text-sm text-(--ink) focus:outline-none focus:border-(--navy)"
          >
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="viewer-desc" class="font-sans text-xs font-medium text-(--ink-muted)">
            Short Description
          </label>
          <textarea
            id="viewer-desc"
            v-model="description"
            rows="3"
            maxlength="500"
            placeholder="Brief summary for readers"
            class="w-full px-3.5 py-2.5 border border-(--rule-strong) bg-white font-sans text-sm text-(--ink) focus:outline-none focus:border-(--navy)"
          />
        </div>

        <div class="flex flex-col gap-1.5">
          <label for="viewer-content" class="font-sans text-xs font-medium text-(--ink-muted)">
            Full Content *
          </label>
          <textarea
            id="viewer-content"
            v-model="content"
            required
            rows="10"
            placeholder="Write your story or announcement..."
            class="w-full px-3.5 py-2.5 border border-(--rule-strong) bg-white font-sans text-sm text-(--ink) focus:outline-none focus:border-(--navy)"
          />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div class="flex flex-col gap-1.5">
            <label for="viewer-image-file" class="font-sans text-xs font-medium text-(--ink-muted)">
              Cover Image Upload (Optional)
            </label>
            <input
              id="viewer-image-file"
              type="file"
              accept="image/png, image/jpeg, image/gif, image/webp"
              class="w-full p-2 border border-(--rule-strong) bg-white text-xs text-(--ink-muted)"
              @change="handleFileChange"
            >
          </div>

          <div class="flex flex-col gap-1.5">
            <label for="viewer-image-url" class="font-sans text-xs font-medium text-(--ink-muted)">
              Or Cover Image URL
            </label>
            <input
              id="viewer-image-url"
              v-model="imageUrl"
              type="url"
              placeholder="https://..."
              class="w-full px-3.5 py-2.5 border border-(--rule-strong) bg-white font-sans text-sm text-(--ink) focus:outline-none focus:border-(--navy)"
            >
          </div>
        </div>

        <div v-if="availableTags && availableTags.length" class="flex flex-col gap-2">
          <span class="font-sans text-xs font-medium text-(--ink-muted)">Tags</span>
          <div class="flex flex-wrap gap-2">
            <label
              v-for="tag in availableTags"
              :key="tag.id"
              class="inline-flex items-center gap-2 px-3 py-1.5 border cursor-pointer transition-colors"
              :class="
                selectedTags.includes(tag.name)
                  ? 'bg-(--navy) text-(--paper) border-(--navy)'
                  : 'bg-(--paper) text-(--ink-muted) border-(--rule-strong) hover:border-(--navy)'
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
      </fieldset>

      <p
        v-if="formError"
        role="alert"
        class="px-4 py-3 border border-(--crimson)/30 bg-(--crimson)/5 font-sans text-xs sm:text-sm text-(--crimson)"
      >
        {{ formError }}
      </p>

      <div class="flex items-center gap-4">
        <button
          type="submit"
          :disabled="isSubmitting"
          class="px-6 py-3 bg-(--navy) text-(--paper) font-mono text-xs uppercase tracking-[0.12em] cursor-pointer hover:bg-(--ink) transition-colors disabled:opacity-50"
        >
          {{ isSubmitting ? 'Submitting...' : 'Submit for Verification' }}
        </button>
      </div>
    </form>
  </div>
</template>
