<script setup lang="ts">
/** Swiss Gallery editorial manifesto explaining BlogPress's digital wall magazine mission. */
import { pageContainer } from '~/utils/layout'
</script>

<template>
  <div :class="[pageContainer, 'py-10 sm:py-14 lg:py-16 flex flex-col gap-16']">
    <header class="flex flex-col gap-6 pb-10 border-b border-(--rule-strong)">
      <span class="font-editorial-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--ink-subtle)">
        About · Editorial Manifesto
      </span>
      <h1 class="font-editorial-sans font-light text-[2.4rem] sm:text-[3.5rem] lg:text-[4.25rem] leading-[1.03] tracking-[-0.03em] text-(--ink) max-w-4xl">
        A digital <span class="font-editorial-serif italic font-normal">wall magazine</span> built for campus clarity.
      </h1>
      <p class="font-editorial-sans text-[1.02rem] leading-[1.7] text-(--ink-muted) max-w-2xl">
        Blogpress bridges the gap between rigid academic portals and fleeting group chats—giving campus leaders, faculty, and student organizations a calm, searchable space to inform students.
      </p>
    </header>

    <!-- Two-column hairline-divided editorial story -->
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pb-14 border-b border-(--rule)">
      <div class="lg:col-span-4 flex flex-col gap-2">
        <span class="font-editorial-mono text-[0.72rem] uppercase tracking-[0.14em] text-(--ink-subtle)">
          01 / Background
        </span>
        <h2 class="font-editorial-serif text-[2.1rem] leading-[1.1] text-(--ink)">
          Our Story
        </h2>
      </div>

      <div class="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-8 font-editorial-sans text-[0.98rem] leading-[1.75] text-(--ink-muted)">
        <p>
          <strong class="font-medium text-(--ink)">Cikarang, Editorial Development — </strong>
          Blogpress was founded to revive the spirit of traditional college wall magazines in a modern digital format. We wanted something familiar yet enduring: a shared board where official notices, student voices, and campus milestones live together without getting buried in chat threads.
        </p>
        <p>
          By pairing structured publishing with instant search, Blogpress acts as a permanent bulletin board for the entire informatics community—ensuring event recaps, workshop announcements, and departmental guidance stay effortless to read and impossible to lose.
        </p>
      </div>
    </section>

    <section class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pb-14 border-b border-(--rule)">
      <div class="lg:col-span-4 flex flex-col gap-2">
        <span class="font-editorial-mono text-[0.72rem] uppercase tracking-[0.14em] text-(--ink-subtle)">
          02 / Direction
        </span>
        <h2 class="font-editorial-serif text-[2.1rem] leading-[1.1] text-(--ink)">
          Vision &amp; Mission
        </h2>
      </div>

      <div class="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-8 font-editorial-sans text-[0.98rem] leading-[1.75] text-(--ink-muted)">
        <div class="flex flex-col gap-2.5">
          <h3 class="font-editorial-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--ink)">
            Vision
          </h3>
          <p>
            To be the trusted, high-signal publication for campus life—reflecting the diversity, technical craft, and momentum happening across our academic community every semester.
          </p>
        </div>

        <div class="flex flex-col gap-2.5">
          <h3 class="font-editorial-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--ink)">
            Mission
          </h3>
          <p>
            To keep essential information transparent, preserve contributions from faculty and student boards, and encourage a culture of thoughtful communication within campus.
          </p>
        </div>
      </div>
    </section>

    <!-- Structured editorial colophon strip -->
    <section class="grid grid-cols-1 sm:grid-cols-3 gap-8">
      <div class="flex flex-col gap-1.5">
        <span class="font-editorial-mono text-[0.68rem] uppercase tracking-[0.14em] text-(--ink-subtle)">
          Format
        </span>
        <p class="font-editorial-serif text-[1.45rem] text-(--ink)">
          Digital Wall Magazine
        </p>
      </div>
      <div class="flex flex-col gap-1.5">
        <span class="font-editorial-mono text-[0.68rem] uppercase tracking-[0.14em] text-(--ink-subtle)">
          Community
        </span>
        <p class="font-editorial-serif text-[1.45rem] text-(--ink)">
          Informatics · Students &amp; Faculty
        </p>
      </div>
      <div class="flex flex-col gap-1.5">
        <span class="font-editorial-mono text-[0.68rem] uppercase tracking-[0.14em] text-(--ink-subtle)">
          Campus Desk
        </span>
        <p class="font-editorial-serif text-[1.45rem] text-(--ink)">
          President University, Cikarang
        </p>
      </div>
    </section>
  </div>
</template>
