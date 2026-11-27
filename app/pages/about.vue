<script setup lang="ts">
/**
 * Editorial About page pairing newspaper column copy with staggered
 * warm-cream pillars and generous vertical cadence.
 */
import * as fontStyles from '~/utils/fontStyles'

const editorialPillars = [
  {
    index: '01',
    title: 'Academic Highlights',
    description: 'Research notes, seminar recaps, and faculty insights preserved in one searchable record.',
    staggerClass: 'lg:min-h-[260px]',
  },
  {
    index: '02',
    title: 'Student Voices',
    description: 'Essays, personal reflections, and cultural commentary written across campus.',
    staggerClass: 'lg:min-h-[210px]',
  },
  {
    index: '03',
    title: 'Event Recaps',
    description: 'Dispatches documenting workshops, student organizations, and community milestones.',
    staggerClass: 'lg:min-h-[240px]',
  },
  {
    index: '04',
    title: 'Department News',
    description: 'Timely announcements and program updates organized for effortless discovery.',
    staggerClass: 'lg:min-h-[190px]',
  },
] as const
</script>

<template>
  <div class="w-full px-6 md:px-10 py-10 lg:py-14 border-l-4 lg:border-l-8 border-l-(--gold) flex-1 flex flex-col gap-20 lg:gap-28">
    <!-- Breadcrumb and page title -->
    <header class="flex flex-col gap-4 border-b border-(--light-grey) pb-8">
      <nav aria-label="Breadcrumb" class="flex items-center gap-2 text-xs font-[Inter-Regular]">
        <NuxtLink to="/" class="editorial-link text-(--dark-grey) hover:text-(--dark-blue)">
          Home
        </NuxtLink>
        <span aria-hidden="true" class="text-(--gold)">/</span>
        <span class="text-(--dark-blue) font-[Inter-SemiBold]">About</span>
      </nav>

      <div class="flex flex-wrap items-baseline justify-between gap-4">
        <h1 class="font-[Helvetica] text-4xl sm:text-5xl leading-[1.02] tracking-[-0.03em] text-(--dark-blue)">
          About Blogpress
        </h1>
        <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--dark-grey)">
          Campus Publication · Est. 2026
        </span>
      </div>
    </header>

    <!-- Band 1: Our Story + Typographic Pull-Quote Masthead -->
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
      <div class="lg:col-span-6 flex flex-col justify-center gap-5 lg:pr-8 lg:border-r lg:border-(--light-grey)">
        <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.2em] text-red-700">
          Our Story
        </span>
        <h2 class="font-[Helvetica] text-3xl sm:text-4xl leading-[1.08] tracking-[-0.02em] text-(--dark-blue)">
          Reviving campus newsletters in an open editorial archive.
        </h2>
        <p :class="[fontStyles.bodyText, 'text-(--black) leading-relaxed max-w-prose']">
          <span :class="fontStyles.bodyTextBold">CIKARANG, TEAM DEVELOPMENT — </span>
          Blogpress was founded to revive the spirit of traditional college newsletters in a digital space.
          We wanted to build something familiar yet fresh, a place where important updates, student voices, and campus stories can live together.
          By using a blog format, we combine the depth and structure of newsletters with the convenience and reach of modern web publishing.
        </p>
        <p :class="[fontStyles.bodyText, 'text-(--dark-grey) leading-relaxed max-w-prose']">
          This platform serves as a digital bulletin board for our entire college community.
          Whether it's academic highlights, event recaps, personal reflections, or department news, Blogpress ensures that no information gets lost.
        </p>
      </div>

      <div class="lg:col-span-6 bg-(--light-cream) border-t-4 border-(--gold) p-8 sm:p-12 flex flex-col justify-between gap-10 min-h-80">
        <div class="flex items-center justify-between text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.18em] text-(--dark-blue-soft)">
          <span>Masthead Edition</span>
          <span>Cikarang · Indonesia</span>
        </div>

        <blockquote class="font-[Helvetica] text-3xl sm:text-[2.45rem] leading-[1.15] tracking-[-0.025em] text-(--dark-blue)">
          “A living record of student thought, research, and everyday campus dispatches.”
        </blockquote>

        <div class="border-t border-(--gold) pt-4 flex flex-wrap items-center justify-between gap-4">
          <span class="text-xs font-[Inter-Regular] text-(--dark-grey)">
            President University Community Bulletin
          </span>
          <NuxtLink to="/blogs" class="editorial-cta-link">
            Browse Archive
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Band 2: Staggered 4-up Editorial Pillars strip -->
    <section aria-label="Editorial pillars" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 items-end border-y border-(--light-grey) py-14">
      <div
        v-for="pillar in editorialPillars"
        :key="pillar.index"
        :class="[pillar.staggerClass, 'bg-(--light-cream) border-t-2 border-(--gold) p-6 flex flex-col justify-between gap-6']"
      >
        <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--dark-blue-soft)">
          {{ pillar.index }}
        </span>
        <div class="flex flex-col gap-2">
          <h3 class="font-[Inter-SemiBold] text-lg text-(--dark-blue)">
            {{ pillar.title }}
          </h3>
          <p class="font-[Inter-Regular] text-sm leading-relaxed text-(--dark-grey)">
            {{ pillar.description }}
          </p>
        </div>
      </div>
    </section>

    <!-- Band 3: Campus Dispatch Panel + Vision & Mission columns -->
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start pb-8">
      <div class="lg:col-span-4 bg-(--dark-blue) text-(--white) border-t-4 border-(--gold) p-8 flex flex-col justify-between gap-8 min-h-64">
        <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.2em] text-(--gold)">
          Campus Dispatch
        </span>
        <p class="font-[Helvetica] text-2xl leading-[1.15] tracking-[-0.02em]">
          Open to writers, clubs, and faculty contributors.
        </p>
        <NuxtLink
          to="/create-post"
          class="editorial-link text-xs font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--gold) w-fit"
        >
          Write a Story →
        </NuxtLink>
      </div>

      <div class="lg:col-span-8 flex flex-col gap-6 lg:pl-8 lg:border-l lg:border-(--light-grey)">
        <h2 class="font-[Helvetica] text-3xl sm:text-4xl leading-[1.08] tracking-[-0.02em] text-(--dark-blue)">
          Vision and Mission
        </h2>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <p :class="[fontStyles.bodyText, 'text-(--black) leading-relaxed md:pr-6 md:border-r md:border-(--light-grey)']">
            <span :class="fontStyles.bodyTextBold">CIKARANG, TEAM DEVELOPMENT — </span>
            Our vision is to be the go-to source of trustworthy, relevant, and engaging information for our college community.
            We aim to create a lasting platform that reflects the diversity, energy, and growth happening on campus every day.
          </p>
          <p :class="[fontStyles.bodyText, 'text-(--dark-grey) leading-relaxed']">
            Our mission is to make information accessible, preserve student and staff contributions, and encourage open communication.
            We are committed to delivering clear, well-organized content while fostering a culture of storytelling, collaboration, and shared knowledge within the academic environment.
          </p>
        </div>
      </div>
    </section>
  </div>
</template>
