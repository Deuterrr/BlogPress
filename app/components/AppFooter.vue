<script setup lang="ts">
/** Minimal Swiss architectural colophon footer separated by 1px hairline rules. */
import { pageContainer } from '~/utils/layout'
</script>

<template>
  <footer class="w-full border-t border-(--rule) bg-(--surface) mt-auto">
    <div :class="[pageContainer, 'py-14 sm:py-16 flex flex-col gap-12']">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8">
        <div class="md:col-span-6 flex flex-col gap-4">
          <NuxtLink
            to="/"
            class="font-editorial-serif text-[2.4rem] leading-none tracking-[-0.02em] text-(--ink) no-underline w-fit"
          >
            Blogpress
          </NuxtLink>
          <p class="font-editorial-sans text-[0.92rem] leading-[1.65] text-(--ink-muted) max-w-md">
            A curated digital campus wall magazine where faculty, student boards, and editorial leads publish official notices and lasting campus dispatches.
          </p>
        </div>

        <div class="md:col-span-3 flex flex-col gap-3">
          <h2 class="font-editorial-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--ink-subtle)">
            Sections
          </h2>
          <ul class="flex flex-col gap-2 font-editorial-sans text-[0.9rem] text-(--ink-muted)">
            <li>
              <NuxtLink to="/" class="hover:text-(--ink) transition-colors no-underline">
                Board
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/blogs" class="hover:text-(--ink) transition-colors no-underline">
                Archive
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/search" class="hover:text-(--ink) transition-colors no-underline">
                Search
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/about" class="hover:text-(--ink) transition-colors no-underline">
                About
              </NuxtLink>
            </li>
          </ul>
        </div>

        <div class="md:col-span-3 flex flex-col gap-3">
          <h2 class="font-editorial-mono text-[0.7rem] uppercase tracking-[0.14em] text-(--ink-subtle)">
            Editorial Desk
          </h2>
          <div class="flex flex-col gap-2 font-editorial-sans text-[0.9rem] text-(--ink-muted)">
            <p>President University, Jl. Ki Hajar Dewantara</p>
            <a
              href="mailto:contact@blogpress.com"
              class="hover:text-(--ink) transition-colors no-underline w-fit"
            >
              contact@blogpress.com
            </a>
          </div>
        </div>
      </div>

      <div class="pt-6 border-t border-(--rule) flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-editorial-mono text-[0.7rem] uppercase tracking-[0.1em] text-(--ink-subtle)">
        <span>© Blogpress 2026</span>
        <span>Digital Campus Wall Magazine · Informatics</span>
      </div>
    </div>
  </footer>
</template>
