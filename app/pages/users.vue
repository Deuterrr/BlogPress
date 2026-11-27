<script setup lang="ts">
/**
 * Live editorial Contributors directory aggregated from published articles,
 * featuring an A–Z jump rail, ghosted beat filter, and sticky dispatch preview.
 */
import type { BlogDto } from '~~/shared/types/blog'
import { formatEditorialDate, getAuthorLabel } from '~/utils/editorial'

interface ContributorSummary {
  id: string
  name: string
  email: string
  initialLetter: string
  postCount: number
  tags: string[]
  latestPost: BlogDto
}

const { blogs, fetchStatus } = useBlogs('contributors-blogs')

const selectedTag = ref('All')
const hoveredContributorId = ref<string | null>(null)
const prefersReducedMotion = ref(false)

const contributors = computed<ContributorSummary[]>(() => {
  const byAuthor = new Map<string, ContributorSummary>()

  for (const blog of blogs.value) {
    const authorId = blog.author.id
    const name = getAuthorLabel(blog.author)
    const firstChar = name.trim().slice(0, 1).toUpperCase()
    const initialLetter = /^[A-Z]$/.test(firstChar) ? firstChar : '#'

    const existing = byAuthor.get(authorId)
    if (!existing) {
      byAuthor.set(authorId, {
        id: authorId,
        name,
        email: blog.author.email,
        initialLetter,
        postCount: 1,
        tags: [...blog.tags],
        latestPost: blog,
      })
      continue
    }

    existing.postCount += 1
    for (const tag of blog.tags) {
      if (!existing.tags.some((t) => t.toLowerCase() === tag.toLowerCase())) {
        existing.tags.push(tag)
      }
    }

    const existingTime = new Date(existing.latestPost.timestamps.postedAt).getTime() || 0
    const nextTime = new Date(blog.timestamps.postedAt).getTime() || 0
    if (nextTime > existingTime) {
      existing.latestPost = blog
    }
  }

  return [...byAuthor.values()].sort((a, b) => a.name.localeCompare(b.name))
})

const availableTags = computed(() => {
  const seen = new Set<string>()
  const collected: string[] = []

  for (const person of contributors.value) {
    for (const rawTag of person.tags) {
      const normalized = rawTag.trim()
      if (!normalized) continue
      const key = normalized.toLowerCase()
      if (!seen.has(key)) {
        seen.add(key)
        collected.push(normalized)
      }
      if (collected.length >= 8) break
    }
    if (collected.length >= 8) break
  }

  return ['All', ...collected]
})

watch(availableTags, (tags) => {
  if (!tags.includes(selectedTag.value)) {
    selectedTag.value = 'All'
  }
})

const groupedContributors = computed(() => {
  const groups = new Map<string, ContributorSummary[]>()
  for (const person of contributors.value) {
    const list = groups.get(person.initialLetter) ?? []
    list.push(person)
    groups.set(person.initialLetter, list)
  }

  return [...groups.entries()]
    .sort(([a], [b]) => {
      if (a === '#') return -1
      if (b === '#') return 1
      return a.localeCompare(b)
    })
    .map(([letter, items]) => ({ letter, items }))
})

const activeLetters = computed(() => groupedContributors.value.map((g) => g.letter))

const matchesSelectedTag = (person: ContributorSummary) => {
  if (selectedTag.value === 'All') return true
  const target = selectedTag.value.toLowerCase()
  return person.tags.some((t) => t.toLowerCase() === target)
}

const activePreviewContributor = computed<ContributorSummary | null>(() => {
  if (hoveredContributorId.value) {
    const hovered = contributors.value.find((c) => c.id === hoveredContributorId.value)
    if (hovered) return hovered
  }
  return contributors.value.find(matchesSelectedTag) ?? contributors.value[0] ?? null
})

const formatCount = (count: number) =>
  `${String(count).padStart(2, '0')} ${count === 1 ? 'Dispatch' : 'Dispatches'}`

const scrollToGroup = (letter: string) => {
  const el = document.getElementById(`group-${letter === '#' ? 'num' : letter}`)
  if (!el) return
  el.scrollIntoView({
    behavior: prefersReducedMotion.value ? 'auto' : 'smooth',
    block: 'start',
  })
}

onMounted(() => {
  prefersReducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
})
</script>

<template>
  <div class="w-full px-6 md:px-10 py-10 lg:py-14 border-l-4 lg:border-l-8 border-l-(--gold) flex-1 flex flex-col gap-10">
    <header class="flex flex-col gap-5 border-b border-(--light-grey) pb-8">
      <nav aria-label="Breadcrumb" class="flex items-center gap-2 text-xs font-[Inter-Regular]">
        <NuxtLink to="/" class="editorial-link text-(--dark-grey) hover:text-(--dark-blue)">
          Home
        </NuxtLink>
        <span aria-hidden="true" class="text-(--gold)">/</span>
        <span class="text-(--dark-blue) font-[Inter-SemiBold]">Contributors</span>
      </nav>

      <div class="flex flex-wrap items-end justify-between gap-4">
        <div class="flex flex-col gap-2">
          <h1 class="font-[Helvetica] text-4xl sm:text-5xl leading-[1.02] tracking-[-0.03em] text-(--dark-blue)">
            Contributors
          </h1>
          <p class="font-[Inter-Regular] text-base leading-relaxed text-(--dark-grey) max-w-2xl">
            Writers, student reporters, and faculty editors shaping BlogPress across campus.
          </p>
        </div>

        <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--dark-grey)">
          {{ contributors.length }} {{ contributors.length === 1 ? 'Contributor' : 'Contributors' }}
        </span>
      </div>

      <!-- Accessible beat/topic filter (dims non-matching rows instead of hiding roster context) -->
      <div
        v-if="availableTags.length > 1"
        class="flex flex-nowrap overflow-x-auto no-scrollbar sm:flex-wrap items-center gap-2 pt-1 pb-1 sm:pb-0"
        role="group"
        aria-label="Filter contributors by beat"
      >
        <button
          v-for="tag in availableTags"
          :key="tag"
          type="button"
          :aria-pressed="selectedTag === tag"
          class="shrink-0 px-3 py-1.5 text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] border transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
          :class="
            selectedTag === tag
              ? 'bg-(--dark-blue) text-(--white) border-(--dark-blue)'
              : 'bg-(--white) text-(--dark-grey) border-(--light-grey) hover:border-(--dark-blue) hover:text-(--dark-blue)'
          "
          @click="selectedTag = tag"
        >
          {{ tag }}
        </button>
      </div>
    </header>

    <BlogsDataStateRenderer :fetch-status="fetchStatus">
      <template #loading>
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-pulse">
          <div class="lg:col-span-8 h-80 bg-(--light-cream)" />
          <div class="lg:col-span-4 h-80 bg-(--light-cream)" />
        </div>
      </template>

      <template #empty>
        <div class="py-12 flex flex-col items-start gap-4">
          <p class="font-[Inter-Regular] text-base text-(--dark-grey)">
            No contributors have published articles yet.
          </p>
          <NuxtLink to="/create-post" class="editorial-btn">
            <span>Write the First Post</span>
            <span class="editorial-btn-arrow" aria-hidden="true">→</span>
          </NuxtLink>
        </div>
      </template>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <!-- Sticky A-Z jump rail (sticky beneath 64px bar on mobile, left rail on desktop) -->
        <nav
          aria-label="Alphabetical contributor index"
          class="lg:col-span-1 sticky top-16 lg:top-28 z-20 bg-(--white)/95 lg:bg-transparent backdrop-blur-sm lg:backdrop-blur-none flex lg:flex-col flex-nowrap overflow-x-auto no-scrollbar lg:overflow-visible gap-2 border-b lg:border-b-0 lg:border-r border-(--light-grey) py-2.5 lg:py-0 lg:pr-4"
        >
          <button
            v-for="letter in activeLetters"
            :key="letter"
            type="button"
            class="shrink-0 w-7 h-7 flex items-center justify-center text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.12em] text-(--dark-grey) hover:text-(--dark-blue) hover:bg-(--light-cream) transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
            @click="scrollToGroup(letter)"
          >
            {{ letter }}
          </button>
        </nav>

        <!-- Grouped Contributor Directory -->
        <div class="lg:col-span-7 flex flex-col gap-10">
          <section
            v-for="group in groupedContributors"
            :id="`group-${group.letter === '#' ? 'num' : group.letter}`"
            :key="group.letter"
            class="scroll-mt-32 lg:scroll-mt-28 flex flex-col"
          >
            <div class="flex items-baseline justify-between border-b border-(--dark-blue) pb-2">
              <h2 class="font-[Helvetica] text-2xl text-(--dark-blue)">
                {{ group.letter }}
              </h2>
              <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)">
                {{ group.items.length }}
              </span>
            </div>

            <ul class="divide-y divide-(--light-grey)">
              <li
                v-for="person in group.items"
                :key="person.id"
                class="editorial-table-row py-4 px-2 transition-opacity duration-400 ease-in-out"
                :class="matchesSelectedTag(person) ? 'opacity-100' : 'opacity-25'"
                @mouseenter="hoveredContributorId = person.id"
                @focusin="hoveredContributorId = person.id"
                @click="hoveredContributorId = person.id"
              >
                <div class="flex flex-wrap items-baseline justify-between gap-4">
                  <div class="flex flex-col gap-1">
                    <NuxtLink
                      :to="`/blogs/${person.latestPost.id}`"
                      class="editorial-link font-[Helvetica] text-2xl text-(--dark-blue) w-fit"
                    >
                      {{ person.name }}
                    </NuxtLink>
                    <div class="flex flex-wrap items-center gap-2 text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.12em] text-(--dark-grey)">
                      <span class="text-(--dark-blue-soft)">{{ formatCount(person.postCount) }}</span>
                      <template v-if="person.tags.length">
                        <span aria-hidden="true" class="text-(--gold)">·</span>
                        <span>{{ person.tags.slice(0, 3).join(', ') }}</span>
                      </template>
                    </div>
                  </div>

                  <NuxtLink
                    :to="`/blogs/${person.latestPost.id}`"
                    class="editorial-cta-link"
                  >
                    Latest Story
                  </NuxtLink>
                </div>
              </li>
            </ul>
          </section>
        </div>

        <!-- Sticky Dispatch Preview Panel -->
        <aside
          aria-label="Contributor dispatch preview"
          class="lg:col-span-4 lg:sticky lg:top-28 lg:self-start flex flex-col gap-6"
        >
          <div
            v-if="activePreviewContributor"
            class="bg-(--light-cream) border-t-2 border-(--gold) p-6 flex flex-col gap-4"
          >
            <div class="flex items-center justify-between text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--dark-blue-soft)">
              <span>Featured Byline</span>
              <span>{{ formatCount(activePreviewContributor.postCount) }}</span>
            </div>

            <NuxtLink
              :to="`/blogs/${activePreviewContributor.latestPost.id}`"
              class="editorial-media-link block w-full aspect-[4/3] overflow-hidden bg-(--white)"
            >
              <img
                v-if="activePreviewContributor.latestPost.image"
                :src="activePreviewContributor.latestPost.image"
                :alt="activePreviewContributor.latestPost.title"
                class="w-full h-full object-cover"
              >
              <div
                v-else
                class="w-full h-full bg-(--white) border border-(--gold) p-5 flex flex-col justify-between"
              >
                <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--dark-blue-soft)">
                  {{ activePreviewContributor.name }}
                </span>
                <span class="font-[Helvetica] text-xl leading-tight text-(--dark-blue) line-clamp-3">
                  {{ activePreviewContributor.latestPost.title }}
                </span>
              </div>
            </NuxtLink>

            <div class="flex flex-col gap-1.5">
              <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)">
                {{ activePreviewContributor.name }} · {{ formatEditorialDate(activePreviewContributor.latestPost.timestamps.postedAt) }}
              </span>
              <h3 class="font-[Inter-SemiBold] text-lg leading-snug text-(--dark-blue)">
                <NuxtLink
                  :to="`/blogs/${activePreviewContributor.latestPost.id}`"
                  class="editorial-link text-inherit"
                >
                  {{ activePreviewContributor.latestPost.title }}
                </NuxtLink>
              </h3>
            </div>

            <div class="pt-1">
              <NuxtLink :to="`/blogs/${activePreviewContributor.latestPost.id}`" class="editorial-btn">
                <span>Read Latest Dispatch</span>
                <span class="editorial-btn-arrow" aria-hidden="true">→</span>
              </NuxtLink>
            </div>
          </div>

          <div class="bg-(--dark-blue) text-(--white) border-t-4 border-(--gold) p-6 flex flex-col gap-4">
            <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.18em] text-(--gold)">
              Join the Masthead
            </span>
            <p class="font-[Inter-Regular] text-sm leading-relaxed text-(--light-blue)">
              Create an account to publish dispatches and build your campus portfolio.
            </p>
            <div class="flex flex-wrap items-center gap-4">
              <NuxtLink
                to="/create-post"
                class="editorial-link text-xs font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--gold)"
              >
                Write a Post →
              </NuxtLink>
              <NuxtLink
                to="/register"
                class="editorial-link text-xs font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--white)"
              >
                Register
              </NuxtLink>
            </div>
          </div>
        </aside>
      </div>
    </BlogsDataStateRenderer>
  </div>
</template>
