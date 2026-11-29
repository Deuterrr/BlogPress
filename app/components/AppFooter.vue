<script setup lang="ts">
/** Editorial dark-blue footer with archive navigation, monumental wordmark, and copyright rule. */
import * as fontStyles from '~/utils/fontStyles'
</script>

<template>
  <footer class="relative z-20 flex bg-(--dark-blue) text-(--white) px-6 md:px-10 pt-14 pb-8 flex-col gap-12 overflow-hidden">
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
      <div class="lg:col-span-5 flex flex-col items-start gap-5">
        <NuxtLink
          to="/"
          class="font-[Helvetica] text-3xl sm:text-4xl tracking-[-0.03em] text-(--white) no-underline"
        >
          Blogpress
        </NuxtLink>
        <p :class="[fontStyles.bodyText, 'text-(--light-blue) max-w-md']">
          Discover fresh perspectives and stay informed with BlogPress, your daily dose of compelling campus stories.
        </p>
      </div>

      <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-8">
        <div class="flex flex-col items-start gap-4">
          <h2 :class="[fontStyles.footerHeader, 'text-xs uppercase tracking-[0.2em]']">
            Navigation
          </h2>
          <ul class="flex flex-col items-start gap-2.5 text-sm font-[Inter-Regular]">
            <li>
              <NuxtLink to="/" class="editorial-link text-(--white)">
                Home
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/blogs" class="editorial-link text-(--white)">
                All Blogs
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/search" class="editorial-link text-(--white)">
                Search
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/about" class="editorial-link text-(--white)">
                About
              </NuxtLink>
            </li>
          </ul>
        </div>

        <div class="flex flex-col items-start gap-4">
          <h2 :class="[fontStyles.footerHeader, 'text-xs uppercase tracking-[0.2em]']">
            Contact
          </h2>
          <div class="flex flex-col items-start gap-2.5 text-sm font-[Inter-Regular]">
            <p class="text-(--light-blue) leading-relaxed">
              President University, Jl. Ki Hajar Dewantara
            </p>
            <a href="mailto:contact@blogpress.com" class="editorial-link text-(--white)">
              contact@blogpress.com
            </a>
          </div>
        </div>

        <div class="flex flex-col items-start gap-4">
          <h2 :class="[fontStyles.footerHeader, 'text-xs uppercase tracking-[0.2em]']">
            Community
          </h2>
          <div class="flex flex-col items-start gap-2.5 text-sm font-[Inter-Regular]">
            <NuxtLink to="/users" class="editorial-link text-(--white)">
              Contributors
            </NuxtLink>
            <NuxtLink to="/getstarted" class="editorial-link text-(--white)">
              Get Started
            </NuxtLink>
            <NuxtLink to="/create-post" class="editorial-link text-(--gold)">
              Write a Post
            </NuxtLink>
          </div>
        </div>
      </div>
    </div>

    <div class="pt-6 border-t border-(--gold) flex flex-wrap items-center justify-between gap-4">
      <p :class="[fontStyles.caption, 'text-(--gold) uppercase tracking-[0.14em]']">
        © Blogpress 2026
      </p>
      <p :class="[fontStyles.caption, 'text-(--light-blue) uppercase tracking-[0.14em]']">
        Campus Editorial Archive
      </p>
    </div>

    <!-- Monumental editorial brand signature echoing print-catalogue colophons -->
    <div
      aria-hidden="true"
      class="w-full pt-2 select-none overflow-hidden"
    >
      <span class="block font-[Helvetica] font-normal uppercase text-(--white)/15 text-[clamp(3.2rem,14vw,11rem)] leading-[0.82] tracking-[-0.04em]">
        BLOGPRESS
      </span>
    </div>
  </footer>
</template>
