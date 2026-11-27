<script setup lang="ts">
/**
 * Warm Broadsheet editorial manifesto / About page replacing legacy
 * empty light-blue placeholder boxes with clean typographic columns.
 */
import * as fontStyles from '~/utils/fontStyles'
import { pageContainer } from '~/utils/layout'
</script>

<template>
  <div :class="[pageContainer, 'pt-10 pb-12 flex flex-col gap-16']">
    <!-- Masthead manifesto header -->
    <header class="max-w-4xl flex flex-col gap-5 pb-10 border-b border-(--ink)">
      <p :class="fontStyles.kicker">
        About Blogpress · Cikarang Editorial Desk
      </p>
      <h1 :class="fontStyles.displayHero">
        Between the <span class="italic text-(--navy)">academic portal</span> and the group chat.
      </h1>
      <p :class="[fontStyles.editorialDeck, 'max-w-2xl']">
        Blogpress reimagines the traditional campus wall magazine for the web—a calm,
        authoritative space where organizers, faculty, and student leaders share updates
        that deserve to be read, remembered, and found again.
      </p>
    </header>

    <!-- Story + Editorial Principles -->
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
      <div class="lg:col-span-7 flex flex-col gap-6">
        <p :class="fontStyles.bodyHeader">
          Our Story
        </p>
        <p :class="fontStyles.proseBody">
          <span class="font-semibold text-(--ink)">CIKARANG, TEAM DEVELOPMENT — </span>
          Blogpress was founded to revive the spirit of traditional college wall magazines
          and newsletters in a clean digital space. Important announcements often vanish inside
          noisy messaging threads, while official institutional portals feel distant and rigid.
        </p>
        <p :class="fontStyles.proseBody">
          By pairing editorial structure with instant search, Blogpress acts as a living
          digital bulletin board for our entire college community—preserving official notices,
          event recaps, workshops, and alumni stories so no meaningful update gets buried.
        </p>
      </div>

      <aside class="lg:col-span-5 bg-(--paper-soft) border border-(--rule) p-7 sm:p-8 flex flex-col gap-5">
        <p :class="fontStyles.kicker">
          Wall Magazine Principles
        </p>
        <ul class="flex flex-col divide-y divide-(--rule)">
          <li class="py-3.5 first:pt-0">
            <p class="font-serif text-xl text-(--ink)">
              Clarity over noise
            </p>
            <p class="font-sans text-sm text-(--ink-muted) mt-1 leading-[1.6]">
              Official notices stand visibly apart from general stories so students never miss deadlines.
            </p>
          </li>
          <li class="py-3.5">
            <p class="font-serif text-xl text-(--ink)">
              Built to stay searchable
            </p>
            <p class="font-sans text-sm text-(--ink-muted) mt-1 leading-[1.6]">
              Every dispatch is archived and indexed by topic—no scrolling past hundreds of chat messages.
            </p>
          </li>
          <li class="py-3.5 last:pb-0">
            <p class="font-serif text-xl text-(--ink)">
              Typography first
            </p>
            <p class="font-sans text-sm text-(--ink-muted) mt-1 leading-[1.6]">
              Designed for calm reading whether a notice is a three-paragraph briefing or a photo recap.
            </p>
          </li>
        </ul>
      </aside>
    </section>

    <!-- Vision & Mission hairline columns -->
    <section class="pt-10 border-t border-(--rule) grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-12">
      <div class="flex flex-col gap-4">
        <p :class="fontStyles.bodyHeader">
          Vision
        </p>
        <h2 :class="fontStyles.displayTitle">
          A lasting campus record.
        </h2>
        <p :class="fontStyles.bodyText">
          To serve as the trusted, readable source of campus information—reflecting the
          energy, achievements, and daily life of Informatics without visual clutter.
        </p>
      </div>

      <div class="flex flex-col gap-4 md:border-l md:border-(--rule) md:pl-12">
        <p :class="fontStyles.bodyHeader">
          Mission
        </p>
        <h2 :class="fontStyles.displayTitle">
          Accessible, organized, enduring.
        </h2>
        <p :class="fontStyles.bodyText">
          To make authoritative announcements effortless to scan, preserve student and
          organizational contributions, and foster a shared culture of storytelling within
          the academic community.
        </p>
      </div>
    </section>

    <!-- Footer CTA strip -->
    <div class="pt-8 border-t border-(--rule) flex flex-wrap items-center justify-between gap-4">
      <p class="font-serif italic text-xl text-(--ink-muted)">
        Ready to read the latest campus dispatches?
      </p>
      <div class="flex items-center gap-4">
        <NuxtLink
          to="/"
          class="px-5 py-2.5 bg-(--navy) text-(--paper) font-mono text-xs uppercase tracking-[0.14em] no-underline hover:bg-(--navy-soft) transition-colors"
        >
          Open Bulletin Board
        </NuxtLink>
        <NuxtLink
          to="/blogs"
          class="px-5 py-2.5 border border-(--navy) text-(--navy) font-mono text-xs uppercase tracking-[0.14em] no-underline hover:bg-(--navy) hover:text-(--paper) transition-colors"
        >
          Browse Archive
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
