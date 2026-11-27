<script setup lang="ts">
/**
 * Sticky right-rail editorial sidebar housing numbered Announcements,
 * square In Focus visual dispatches, and Campus Desk navigation shortcuts.
 */
import type { BlogDto } from '~~/shared/types/blog'

defineProps<{
  announcements: BlogDto[]
  dispatches: BlogDto[]
}>()

const formatItemIndex = (idx: number) => String(idx + 1).padStart(2, '0')

// Format dates in UTC so SSR and client hydration render identical strings.
const formatUtcDate = (iso: string) => {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}
</script>

<template>
  <aside
    aria-label="Announcements and featured dispatches"
    class="lg:sticky lg:top-28 lg:self-start bg-(--light-cream) border-t-2 border-(--gold) p-6 lg:p-7 flex flex-col gap-10"
  >
    <!-- Numbered Announcements briefing -->
    <section class="flex flex-col gap-4">
      <div class="flex items-baseline justify-between border-b border-(--gold) pb-2">
        <h2 class="font-[Inter-SemiBold] text-xs uppercase tracking-[0.2em] text-(--dark-blue)">
          Announcements
        </h2>
        <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)">
          {{ formatItemIndex(Math.max(0, announcements.length - 1)) }}
        </span>
      </div>

      <div v-if="announcements.length" class="flex flex-col gap-4">
        <article
          v-for="(item, idx) in announcements"
          :key="item.id"
          class="border-b border-(--gold) pb-4 last:border-b-0 last:pb-0 flex flex-col gap-1.5"
        >
          <div class="flex items-center gap-2 text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)">
            <span class="text-(--dark-blue-soft)">{{ formatItemIndex(idx) }}</span>
            <span aria-hidden="true" class="text-(--gold)">/</span>
            <time :datetime="item.timestamps.postedAt">
              {{ formatUtcDate(item.timestamps.postedAt) }}
            </time>
          </div>

          <h3 class="font-[Inter-SemiBold] text-base leading-snug text-(--dark-blue)">
            <NuxtLink :to="`/blogs/${item.id}`" class="editorial-link text-inherit">
              {{ item.title }}
            </NuxtLink>
          </h3>

          <p class="font-[Inter-Regular] text-sm leading-relaxed text-(--dark-grey) line-clamp-2">
            {{ item.description || item.content }}
          </p>
        </article>
      </div>

      <p v-else class="font-[Inter-Regular] text-sm leading-relaxed text-(--dark-grey)">
        No campus announcements have been tagged yet. Tag a post with “announcement” to highlight it here.
      </p>
    </section>

    <!-- In Focus square dispatches: 2 columns on mobile, single stacked rail on desktop -->
    <section v-if="dispatches.length" class="flex flex-col gap-4">
      <div class="flex items-baseline justify-between border-b border-(--gold) pb-2">
        <h2 class="font-[Inter-SemiBold] text-xs uppercase tracking-[0.2em] text-(--dark-blue)">
          In Focus
        </h2>
        <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)">
          Dispatches
        </span>
      </div>

      <div class="grid grid-cols-2 gap-4 lg:grid-cols-1 lg:gap-5">
        <article
          v-for="item in dispatches"
          :key="item.id"
          class="flex flex-col gap-2.5"
        >
          <NuxtLink
            :to="`/blogs/${item.id}`"
            class="editorial-media-link block w-full aspect-square overflow-hidden bg-(--white)"
          >
            <img
              v-if="item.image"
              :src="item.image"
              :alt="item.title"
              loading="lazy"
              class="w-full h-full object-cover"
            >
            <div
              v-else
              class="w-full h-full bg-(--white) border border-(--gold) p-4 flex flex-col justify-between"
            >
              <span class="text-[10px] font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--dark-blue-soft)">
                {{ item.tags[0] || 'Blogpress' }}
              </span>
              <span class="font-[Helvetica] text-lg leading-tight text-(--dark-blue) line-clamp-3">
                {{ item.title }}
              </span>
            </div>
          </NuxtLink>

          <div class="flex flex-col gap-1">
            <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.12em] text-(--dark-grey) truncate">
              {{ item.author.displayName || item.author.email }}
            </span>

            <h3 class="font-[Inter-SemiBold] text-sm leading-snug text-(--black) line-clamp-2">
              <NuxtLink :to="`/blogs/${item.id}`" class="editorial-link text-inherit">
                {{ item.title }}
              </NuxtLink>
            </h3>

            <div class="pt-0.5">
              <NuxtLink :to="`/blogs/${item.id}`" class="editorial-cta-link">
                Read
              </NuxtLink>
            </div>
          </div>
        </article>
      </div>
    </section>

    <!-- Campus Desk shortcuts -->
    <section class="border-t border-(--gold) pt-6 flex flex-col gap-4">
      <div class="flex flex-col gap-1">
        <h2 class="font-[Inter-SemiBold] text-xs uppercase tracking-[0.2em] text-(--dark-blue)">
          Campus Desk
        </h2>
        <p class="font-[Inter-Regular] text-sm leading-relaxed text-(--dark-grey)">
          Share a student perspective, event recap, or campus dispatch with the archive.
        </p>
      </div>

      <div class="flex flex-wrap items-center gap-4">
        <NuxtLink to="/create-post" class="editorial-btn">
          <span>Submit a Story</span>
          <span class="editorial-btn-arrow" aria-hidden="true">→</span>
        </NuxtLink>
        <NuxtLink
          to="/search"
          class="editorial-link text-xs font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-blue-soft)"
        >
          Search Archive
        </NuxtLink>
      </div>
    </section>
  </aside>
</template>
