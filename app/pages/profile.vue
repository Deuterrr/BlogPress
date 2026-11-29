<script setup lang="ts">
/**
 * Authenticated user profile workspace pairing an Author Dossier card with a
 * hairline index of the signed-in author's published dispatches.
 */
import { estimateReadTime, formatEditorialDate } from '~/utils/editorial'

const router = useRouter()
const { loggedIn, user, clear } = useUserSession()

const { blogs, fetchStatus } = useBlogs('profile-blogs')

const myPosts = computed(() => {
  const userId = user.value?.id
  if (!userId) return []
  return blogs.value.filter((blog) => blog.author.id === userId)
})

const formatCount = (count: number) =>
  `${String(count).padStart(2, '0')} ${count === 1 ? 'Dispatch' : 'Dispatches'}`

async function handleLogout() {
  await $fetch('/api/auth/logout', { method: 'POST' })
  await clear()
  await router.push('/')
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
        <span class="text-(--dark-blue) font-[Inter-SemiBold]">Profile</span>
      </nav>

      <h1 class="font-[Helvetica] text-4xl sm:text-5xl leading-[1.02] tracking-[-0.03em] text-(--dark-blue)">
        Profile
      </h1>
    </header>

    <div v-if="loggedIn && user" class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
      <!-- Left 4-column Author Dossier -->
      <aside class="lg:col-span-4 bg-(--light-cream) border-t-4 border-(--gold) p-6 sm:p-8 flex flex-col gap-6">
        <div class="flex flex-col gap-1.5 border-b border-(--gold) pb-5">
          <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--dark-blue-soft)">
            Signed In Author
          </span>
          <p class="font-[Helvetica] text-3xl text-(--dark-blue)">
            {{ user.displayName || user.email }}
          </p>
          <p class="font-[Inter-Regular] text-sm text-(--dark-grey)">
            {{ user.email }}
          </p>
        </div>

        <div class="flex items-baseline justify-between text-xs">
          <span class="font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)">
            Published
          </span>
          <span class="font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-blue)">
            {{ formatCount(myPosts.length) }}
          </span>
        </div>

        <div class="flex flex-wrap items-center gap-4 pt-2">
          <NuxtLink to="/create-post" class="editorial-btn">
            <span>Write a New Post</span>
            <span class="editorial-btn-arrow" aria-hidden="true">→</span>
          </NuxtLink>
          <button
            type="button"
            class="px-5 py-2.5 border border-(--light-grey) bg-(--white) text-(--dark-grey) font-[Inter-SemiBold] text-xs uppercase tracking-[0.12em] cursor-pointer hover:border-(--dark-blue) hover:text-(--dark-blue) transition-colors focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
            @click="handleLogout"
          >
            Sign Out
          </button>
        </div>
      </aside>

      <!-- Right 8-column Published Dispatches index -->
      <section aria-label="Your published dispatches" class="lg:col-span-8 flex flex-col gap-6">
        <div class="flex items-baseline justify-between border-b border-(--light-grey) pb-3">
          <h2 class="font-[Helvetica] text-2xl sm:text-3xl text-(--dark-blue)">
            Your Published Dispatches
          </h2>
          <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)">
            {{ formatCount(myPosts.length) }}
          </span>
        </div>

        <BlogsDataStateRenderer :fetch-status="fetchStatus">
          <template #loading>
            <div class="h-40 bg-(--light-cream) animate-pulse" />
          </template>

          <template #empty>
            <p class="font-[Inter-Regular] text-base text-(--dark-grey) py-6">
              You have not published any dispatches yet.
            </p>
          </template>

          <p v-if="myPosts.length === 0" class="font-[Inter-Regular] text-base text-(--dark-grey) py-6">
            You have not published any dispatches yet. Use the button on the left to start your first story.
          </p>

          <div v-else class="flex flex-col divide-y divide-(--light-grey) border-t border-(--light-grey)">
            <article
              v-for="post in myPosts"
              :key="post.id"
              class="editorial-table-row py-5 px-3 flex flex-col gap-2"
            >
              <div class="flex flex-wrap items-center gap-2 text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)">
                <time :datetime="post.timestamps.postedAt">
                  {{ formatEditorialDate(post.timestamps.postedAt) }}
                </time>
                <span aria-hidden="true" class="text-(--gold)">·</span>
                <span class="text-(--dark-blue-soft)">{{ post.tags[0] || 'Editorial' }}</span>
                <span aria-hidden="true" class="text-(--light-grey)">·</span>
                <span>{{ estimateReadTime(post.content || post.description) }}</span>
              </div>

              <h3 class="font-[Inter-SemiBold] text-xl text-(--dark-blue)">
                <NuxtLink :to="`/blogs/${post.id}`" class="editorial-link text-inherit">
                  {{ post.title }}
                </NuxtLink>
              </h3>

              <p class="font-[Inter-Regular] text-sm text-(--dark-grey) line-clamp-2 max-w-[65ch]">
                {{ post.description || post.content }}
              </p>
            </article>
          </div>
        </BlogsDataStateRenderer>
      </section>
    </div>

    <div
      v-else
      class="max-w-2xl p-8 bg-(--light-cream) border-t-4 border-(--gold) flex flex-col gap-5"
    >
      <p class="font-[Inter-Regular] text-base text-(--dark-grey)">
        Sign in to publish articles and manage your BlogPress profile.
      </p>
      <div class="flex flex-wrap items-center gap-4">
        <NuxtLink to="/login" class="editorial-btn">
          <span>Login</span>
          <span class="editorial-btn-arrow" aria-hidden="true">→</span>
        </NuxtLink>
        <NuxtLink
          to="/register"
          class="editorial-link text-xs font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-blue-soft)"
        >
          Register
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
