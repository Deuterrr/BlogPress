<script setup lang="ts">
/**
 * Magazine 7/5 article reader with sticky Article Dossier, two-step safe
 * author delete confirmation, and tag-prioritized Related Articles shelf.
 */
import type { BlogDto } from '~~/shared/types/blog'
import { estimateReadTime, formatEditorialDate, getAuthorLabel } from '~/utils/editorial'

const route = useRoute()
const router = useRouter()
const { user } = useUserSession()

const blogId = computed(() => String(route.params.id ?? ''))

const { data: blog, status, error } = await useAsyncData<BlogDto>(
  () => `blog-${blogId.value}`,
  () => $fetch<BlogDto>(`/api/blogs/${blogId.value}`),
)

const { blogs: archiveBlogs } = useBlogs('related-blogs')

const isAuthor = computed(() =>
  Boolean(user.value?.id && blog.value?.author.id === user.value.id),
)

const confirmDeleteOpen = ref(false)
const isDeleting = ref(false)
const deleteError = ref<string | null>(null)

const formattedDate = computed(() =>
  blog.value?.timestamps.postedAt ? formatEditorialDate(blog.value.timestamps.postedAt, 'long') : '',
)

const readTime = computed(() =>
  blog.value ? estimateReadTime(blog.value.content || blog.value.description) : '',
)

const authorLabel = computed(() =>
  blog.value ? getAuthorLabel(blog.value.author) : '',
)

// Prioritize articles sharing at least one tag with the current dispatch,
// then backfill with recent posts up to 3 items.
const relatedBlogs = computed<BlogDto[]>(() => {
  const current = blog.value
  if (!current) return []

  const currentTags = new Set(current.tags.map((t) => t.toLowerCase()))
  const others = archiveBlogs.value.filter((candidate) => candidate.id !== current.id)

  const matching = others.filter((candidate) =>
    candidate.tags.some((tag) => currentTags.has(tag.toLowerCase())),
  )
  const fallback = others.filter(
    (candidate) => !matching.some((item) => item.id === candidate.id),
  )

  return [...matching, ...fallback].slice(0, 3)
})

watch(blogId, () => {
  confirmDeleteOpen.value = false
  deleteError.value = null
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
  <article class="w-full px-6 md:px-10 py-10 lg:py-14 border-l-4 lg:border-l-8 border-l-(--gold) flex-1 flex flex-col">
    <div class="max-w-6xl w-full mx-auto flex flex-col gap-12">
      <nav aria-label="Breadcrumb" class="flex flex-wrap items-center gap-2 text-xs font-[Inter-Regular]">
        <NuxtLink to="/" class="editorial-link text-(--dark-grey) hover:text-(--dark-blue)">
          Home
        </NuxtLink>
        <span aria-hidden="true" class="text-(--gold)">/</span>
        <NuxtLink to="/blogs" class="editorial-link text-(--dark-grey) hover:text-(--dark-blue)">
          All Blogs
        </NuxtLink>
        <template v-if="blog">
          <span aria-hidden="true" class="text-(--gold)">/</span>
          <span class="text-(--dark-blue) font-[Inter-SemiBold] line-clamp-1">
            {{ blog.title }}
          </span>
        </template>
      </nav>

      <div v-if="status === 'pending'" class="animate-pulse text-(--dark-grey) py-12 font-[Inter-Regular]">
        Loading article...
      </div>

      <div v-else-if="error || !blog" class="py-12 flex flex-col items-start gap-4">
        <h1 class="font-[Helvetica] text-3xl sm:text-4xl text-(--dark-blue)">
          Article Not Found
        </h1>
        <p class="font-[Inter-Regular] text-base text-(--dark-grey)">
          This post may have been removed or the link is invalid.
        </p>
        <NuxtLink to="/blogs" class="editorial-btn">
          <span>Back to All Blogs</span>
          <span class="editorial-btn-arrow" aria-hidden="true">→</span>
        </NuxtLink>
      </div>

      <template v-else>
        <!-- Full-width editorial masthead header -->
        <header class="flex flex-col gap-5 border-b border-(--light-grey) pb-8">
          <div v-if="blog.tags.length" class="flex flex-wrap gap-2">
            <span
              v-for="tag in blog.tags"
              :key="tag"
              class="px-2.5 py-1 bg-(--light-cream) border border-(--gold) text-(--dark-blue-soft) font-[Inter-SemiBold] text-[11px] tracking-[0.14em] uppercase"
            >
              {{ tag }}
            </span>
          </div>

          <h1 class="font-[Helvetica] text-3xl sm:text-5xl lg:text-[3.25rem] leading-[1.04] tracking-[-0.03em] text-(--dark-blue) max-w-4xl">
            {{ blog.title }}
          </h1>

          <p v-if="blog.description" class="font-[Inter-Regular] text-lg sm:text-xl leading-relaxed text-(--dark-grey) max-w-[65ch]">
            {{ blog.description }}
          </p>
        </header>

        <!-- Magazine 7/5 split: prose left (after cover/dossier on mobile), sticky cover + Article Dossier right -->
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div class="lg:col-span-7 order-2 lg:order-1 flex flex-col gap-10">
            <div class="font-[Inter-Regular] text-base sm:text-[17px] leading-[1.75] whitespace-pre-line text-(--black) max-w-[65ch]">
              {{ blog.content }}
            </div>

            <!-- Two-step safe author delete control -->
            <div v-if="isAuthor" class="border-t border-(--light-grey) pt-6 flex flex-col gap-3">
              <div v-if="!confirmDeleteOpen" class="flex items-center gap-4">
                <button
                  type="button"
                  class="px-4 py-2 border border-red-700 text-red-700 font-[Inter-SemiBold] text-xs uppercase tracking-[0.12em] cursor-pointer hover:bg-red-700 hover:text-(--white) transition-colors focus-visible:outline-2 focus-visible:outline-red-700 focus-visible:outline-offset-2"
                  @click="confirmDeleteOpen = true"
                >
                  Delete Post
                </button>
              </div>

              <div v-else class="p-4 bg-(--light-cream) border-l-4 border-red-700 flex flex-wrap items-center justify-between gap-4">
                <p class="font-[Inter-Regular] text-sm text-(--black)">
                  Permanently remove this post from public listings?
                </p>
                <div class="flex items-center gap-3">
                  <button
                    type="button"
                    :disabled="isDeleting"
                    class="px-4 py-2 bg-red-700 text-(--white) font-[Inter-SemiBold] text-xs uppercase tracking-[0.12em] cursor-pointer hover:opacity-90 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-red-700 focus-visible:outline-offset-2"
                    @click="handleDelete"
                  >
                    {{ isDeleting ? 'Deleting...' : 'Confirm Delete' }}
                  </button>
                  <button
                    type="button"
                    :disabled="isDeleting"
                    class="px-4 py-2 border border-(--light-grey) bg-(--white) text-(--dark-grey) font-[Inter-SemiBold] text-xs uppercase tracking-[0.12em] cursor-pointer hover:border-(--dark-blue) hover:text-(--dark-blue) focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
                    @click="confirmDeleteOpen = false"
                  >
                    Cancel
                  </button>
                </div>
              </div>

              <p v-if="deleteError" class="text-red-700 text-sm font-[Inter-Regular]">
                {{ deleteError }}
              </p>
            </div>
          </div>

          <aside class="lg:col-span-5 order-1 lg:order-2 lg:sticky lg:top-28 lg:self-start flex flex-col gap-6">
            <figure v-if="blog.image" class="w-full overflow-hidden bg-(--light-cream)">
              <img
                :src="blog.image"
                :alt="blog.title"
                class="w-full max-h-[460px] object-cover"
              >
            </figure>

            <div
              v-else
              class="w-full bg-(--light-cream) border-t-4 border-(--gold) p-8 flex flex-col justify-between gap-6 min-h-48"
            >
              <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.18em] text-(--dark-blue-soft)">
                Blogpress Dispatch
              </span>
              <p class="font-[Helvetica] text-2xl leading-tight text-(--dark-blue)">
                {{ blog.title }}
              </p>
            </div>

            <!-- Article Dossier -->
            <div class="bg-(--light-cream) border-t-2 border-(--gold) p-6 flex flex-col gap-4">
              <h2 class="font-[Inter-SemiBold] text-xs uppercase tracking-[0.2em] text-(--dark-blue) border-b border-(--gold) pb-2">
                Article Dossier
              </h2>

              <dl class="grid grid-cols-1 gap-3 text-sm">
                <div class="flex items-baseline justify-between gap-4 border-b border-(--gold)/60 pb-2">
                  <dt class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)">
                    Author
                  </dt>
                  <dd class="font-[Inter-SemiBold] text-(--dark-blue) text-right">
                    {{ authorLabel }}
                  </dd>
                </div>

                <div v-if="formattedDate" class="flex items-baseline justify-between gap-4 border-b border-(--gold)/60 pb-2">
                  <dt class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)">
                    Published
                  </dt>
                  <dd class="font-[Inter-Regular] text-(--black) text-right">
                    <time :datetime="blog.timestamps.postedAt">{{ formattedDate }}</time>
                  </dd>
                </div>

                <div class="flex items-baseline justify-between gap-4 border-b border-(--gold)/60 pb-2">
                  <dt class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)">
                    Reading Time
                  </dt>
                  <dd class="font-[Inter-Regular] text-(--black) text-right">
                    {{ readTime }}
                  </dd>
                </div>

                <div class="flex items-baseline justify-between gap-4">
                  <dt class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)">
                    Topics
                  </dt>
                  <dd class="font-[Inter-Regular] text-(--dark-blue-soft) text-right">
                    {{ blog.tags.length ? blog.tags.join(', ') : 'Editorial' }}
                  </dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>

        <!-- Related Articles 3-column shelf -->
        <section
          v-if="relatedBlogs.length"
          aria-label="Related articles"
          class="border-t border-(--light-grey) pt-12 flex flex-col gap-8"
        >
          <div class="flex flex-wrap items-baseline justify-between gap-4">
            <h2 class="font-[Helvetica] text-2xl sm:text-3xl tracking-[-0.02em] text-(--dark-blue)">
              Related Articles
            </h2>
            <NuxtLink to="/blogs" class="editorial-cta-link">
              View All Archive
            </NuxtLink>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
            <HomeEditorialCard
              v-for="item in relatedBlogs"
              :key="item.id"
              :blog="item"
              variant="grid"
              aspect-variant="classic"
            />
          </div>
        </section>

        <footer class="border-t border-(--light-grey) pt-8 flex flex-wrap items-center justify-between gap-4">
          <NuxtLink to="/blogs" class="editorial-btn">
            <span>All Blogs</span>
            <span class="editorial-btn-arrow" aria-hidden="true">→</span>
          </NuxtLink>
          <NuxtLink
            to="/search"
            class="editorial-link text-xs font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey) hover:text-(--dark-blue)"
          >
            Search Archive
          </NuxtLink>
        </footer>
      </template>
    </div>
  </article>
</template>
