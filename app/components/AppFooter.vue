<script setup lang="ts">
/** Editorial dark-blue footer with gold section headings and copyright rule. */
import * as fontStyles from '~/utils/fontStyles'

const colorTextFooter = 'text-(--white)'
</script>

<template>
  <footer class="flex px-10 py-12 bg-(--dark-blue) flex-col gap-12 overflow-hidden">
    <div class="flex flex-col md:flex-row gap-10 justify-between">
      <div class="flex-1 inline-flex flex-col items-start gap-8">
        <div :class="[fontStyles.pageTitle, colorTextFooter, 'text-7xl pl-1']">
          Blogpress
        </div>
        <div :class="['w-full md:w-[56%]', fontStyles.bodyText, colorTextFooter, 'px-2 inline-flex gap-2.5']">
          Discover fresh perspectives and stay informed with BlogPress, your daily dose of compelling blog posts.
        </div>
      </div>

      <div class="w-fit pt-2 flex flex-wrap justify-start items-start gap-16 box-border">
        <div class="w-48 px-2 inline-flex flex-col justify-start items-start gap-6 pt-3">
          <h2 :class="fontStyles.footerHeader">
            Contact
          </h2>
          <div class="flex flex-col justify-start items-start gap-2">
            <a href="#" :class="[fontStyles.bodyText, colorTextFooter]">
              President University, Jl. Ki Hajar Dewantara
            </a>
            <a href="mailto:contact@blogpress.com" :class="[fontStyles.bodyText, colorTextFooter]">
              contact@blogpress.com
            </a>
          </div>
        </div>

        <div class="w-48 px-2 inline-flex flex-col justify-start items-start gap-6 pt-3">
          <h2 :class="fontStyles.footerHeader">
            Community
          </h2>
          <div class="flex flex-col justify-start items-start gap-2">
            <a href="#" :class="[fontStyles.bodyText, colorTextFooter]">
              LinkedIn
            </a>
            <a href="#" :class="[fontStyles.bodyText, colorTextFooter]">
              Discord
            </a>
          </div>
        </div>
      </div>
    </div>

    <div class="mx-2 self-stretch pb-3 border-b border-(--gold) inline-flex justify-start items-end gap-5">
      <div class="w-80 inline-flex flex-col justify-start items-start gap-1">
        <div class="h-4">
          <p :class="[fontStyles.caption, 'text-(--gold)']">
            © Blogpress 2026
          </p>
        </div>
      </div>
    </div>
  </footer>
</template>
