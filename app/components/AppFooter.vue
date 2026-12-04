<script setup lang="ts">
/** Warm Broadsheet dark heritage-navy editorial colophon footer. */
import * as fontStyles from '~/utils/fontStyles'
import { pageContainer } from '~/utils/layout'
import { SITE_DESCRIPTION, SITE_MEDIA_LINKS, SITE_NAV_ITEMS } from '~/utils/site'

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
            {{ SITE_DESCRIPTION }}
          </p>
        </div>

        <div class="md:col-span-3 flex flex-col gap-4">
          <h2 :class="fontStyles.footerHeader">
            Navigation
          </h2>
          <ul class="flex flex-col gap-2.5 text-sm text-(--paper)/80">
            <li v-for="item in SITE_NAV_ITEMS" :key="item.to">
              <NuxtLink
                :to="item.to"
                class="hover:text-(--paper) transition-colors no-underline"
              >
                {{ item.label }}
              </NuxtLink>
            </li>
          </ul>
        </div>

        <div class="md:col-span-3 flex flex-col gap-4">
          <h2 :class="fontStyles.footerHeader">
            Media
          </h2>
          <ul class="flex flex-col gap-2.5">
            <li v-for="media in SITE_MEDIA_LINKS" :key="media.label">
              <a
                :href="media.href"
                class="inline-flex items-center gap-2 font-mono text-[0.78rem] tracking-[0.02em] text-(--paper)/80 hover:text-(--paper) transition-colors no-underline w-fit"
                @click="media.href === '#' ? $event.preventDefault() : undefined"
              >
                <MediaIcon :icon="media.icon" class="text-(--brass-soft) shrink-0" />
                <span>{{ media.display }}</span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div class="pt-6 border-t border-(--brass)/35 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <p class="font-mono text-[11px] uppercase tracking-[0.14em] text-(--brass-soft)">
          © {{ currentYear }} Blogpress. All rights reserved.
        </p>
        <div class="flex items-center gap-5 font-mono text-[11px] uppercase tracking-[0.14em] text-(--paper)/65">
          <NuxtLink
            to="/legal#terms"
            class="hover:text-(--paper) transition-colors no-underline"
          >
            Terms
          </NuxtLink>
          <NuxtLink
            to="/legal#privacy"
            class="hover:text-(--paper) transition-colors no-underline"
          >
            Privacy
          </NuxtLink>
        </div>
      </div>
    </div>
  </footer>
</template>
