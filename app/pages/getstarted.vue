<script setup lang="ts">
/** Onboarding page introducing BlogPress publishing with a 3-step editorial guide. */

const guideSteps = [
  {
    index: '01',
    title: 'Explore',
    description: 'Browse campus announcements, long-form essays, and searchable dispatches across every department.',
  },
  {
    index: '02',
    title: 'Draft',
    description: 'Compose in the live-preview studio with cover photography, concise summaries, and topic tags.',
  },
  {
    index: '03',
    title: 'Publish',
    description: 'Share your article immediately to the BlogPress archive and build your contributor byline.',
  },
] as const
</script>

<template>
  <div class="w-full px-6 md:px-10 py-10 lg:py-16 border-l-4 lg:border-l-8 border-l-(--gold) flex-1 flex flex-col">
    <div class="max-w-5xl w-full mx-auto flex flex-col gap-12">
      <nav aria-label="Breadcrumb" class="flex items-center gap-2 text-xs font-[Inter-Regular]">
        <NuxtLink to="/" class="editorial-link text-(--dark-grey) hover:text-(--dark-blue)">
          Home
        </NuxtLink>
        <span aria-hidden="true" class="text-(--gold)">/</span>
        <span class="text-(--dark-blue) font-[Inter-SemiBold]">Get Started</span>
      </nav>

      <section class="flex flex-col items-start gap-6 border-t border-(--light-grey) pt-10">
        <p class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.2em] text-red-700">
          Welcome
        </p>
        <h1 class="font-[Helvetica] text-4xl sm:text-5xl leading-[1.04] tracking-[-0.03em] text-(--dark-blue)">
          Get Started with Blogpress
        </h1>
        <p class="font-[Inter-Regular] text-lg leading-relaxed text-(--dark-grey) max-w-2xl">
          Publish campus updates, technical write-ups, and community stories in one searchable editorial archive.
        </p>
        <div class="flex flex-wrap items-center gap-6 pt-2">
          <NuxtLink to="/register" class="editorial-btn">
            <span>Create an Account</span>
            <span class="editorial-btn-arrow" aria-hidden="true">→</span>
          </NuxtLink>
          <NuxtLink
            to="/blogs"
            class="editorial-link text-xs font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-blue-soft)"
          >
            Browse Blogs
          </NuxtLink>
        </div>
      </section>

      <section aria-label="How BlogPress works" class="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-(--light-grey) pt-10">
        <div
          v-for="step in guideSteps"
          :key="step.index"
          class="bg-(--light-cream) border-t-2 border-(--gold) p-6 flex flex-col gap-4"
        >
          <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--dark-blue-soft)">
            {{ step.index }}
          </span>
          <h2 class="font-[Helvetica] text-2xl text-(--dark-blue)">
            {{ step.title }}
          </h2>
          <p class="font-[Inter-Regular] text-sm leading-relaxed text-(--dark-grey)">
            {{ step.description }}
          </p>
        </div>
      </section>
    </div>
  </div>
</template>
