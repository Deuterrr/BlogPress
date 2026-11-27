<script setup lang="ts">
/** Warm Broadsheet dark heritage-navy editorial colophon footer. */
import * as fontStyles from '~/utils/fontStyles'
import { pageContainer } from '~/utils/layout'

const currentYear = new Date().getFullYear()
</script>

<template>
  <footer class="mt-20 bg-(--navy) text-(--paper) border-t border-(--navy-soft)">
    <div :class="[pageContainer, 'py-14 sm:py-16 flex flex-col gap-12']">
      <div class="grid grid-cols-1 md:grid-cols-12 gap-10">
        <div class="md:col-span-6 flex flex-col gap-4 max-w-md">
          <NuxtLink
            to="/"
            class="font-serif text-3xl sm:text-4xl tracking-[-0.025em] text-(--paper) no-underline w-fit"
          >
            Blogpress
          </NuxtLink>
          <p class="font-sans text-sm leading-[1.7] text-(--paper)/75">
            A digital campus wall magazine built for clarity—bringing official notices,
            informatics updates, and student stories out of ephemeral group chats and into
            a lasting editorial archive.
          </p>
        </div>

        <div class="md:col-span-3 flex flex-col gap-4">
          <h2 :class="fontStyles.footerHeader">
            Directory
          </h2>
          <ul class="flex flex-col gap-2.5 text-sm text-(--paper)/80">
            <li>
              <NuxtLink to="/" class="hover:text-(--paper) transition-colors no-underline">
                Bulletin Board
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/blogs" class="hover:text-(--paper) transition-colors no-underline">
                Full Archive
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/search" class="hover:text-(--paper) transition-colors no-underline">
                Search Index
              </NuxtLink>
            </li>
            <li>
              <NuxtLink to="/about" class="hover:text-(--paper) transition-colors no-underline">
                About &amp; Manifesto
              </NuxtLink>
            </li>
          </ul>
        </div>

        <div class="md:col-span-3 flex flex-col gap-4">
          <h2 :class="fontStyles.footerHeader">
            Editorial Desk
          </h2>
          <div class="flex flex-col gap-2.5 text-sm text-(--paper)/80 leading-[1.6]">
            <p>President University<br>Jl. Ki Hajar Dewantara, Cikarang</p>
            <a
              href="mailto:contact@blogpress.com"
              class="text-(--brass-soft) hover:text-(--paper) transition-colors no-underline w-fit"
            >
              contact@blogpress.com
            </a>
          </div>
        </div>
      </div>

      <div class="pt-6 border-t border-(--brass)/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-(--brass-soft)">
          © {{ currentYear }} Blogpress Editorial Board
        </p>
        <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-(--paper)/50">
          Informatics Digital Wall Magazine
        </p>
      </div>
    </div>
  </footer>
</template>
