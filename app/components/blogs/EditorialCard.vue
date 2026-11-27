<script setup lang="ts">
/**
 * Image-optional Warm Broadsheet dispatch card.
 * Renders a complete typographic layout when no cover image exists, and
 * elevates seamlessly with framed photography when a cover URL is present.
 */
import type { BlogDto } from '~~/shared/types/blog'
import {
  estimateReadMinutes,
  formatEditorialDate,
  formatIssueIndex,
  getAuthorLabel,
  getExcerpt,
  isAnnouncement,
} from '~/utils/editorial'
import * as fontStyles from '~/utils/fontStyles'

const props = defineProps<{
  blog: BlogDto
  index?: number
}>()

const primaryTag = computed(() => props.blog.tags[0] || 'Dispatch')
const formattedDate = computed(() => formatEditorialDate(props.blog.timestamps.postedAt))
const readTime = computed(() => estimateReadMinutes(props.blog.content))
const authorLabel = computed(() => getAuthorLabel(props.blog))
const excerpt = computed(() => getExcerpt(props.blog))
const announcementFlag = computed(() => isAnnouncement(props.blog))
const issueNumber = computed(() =>
  typeof props.index === 'number' ? formatIssueIndex(props.index) : null,
)
</script>

<template>
  <NuxtLink
    :to="`/blogs/${blog.id}`"
    class="group flex flex-col justify-between gap-5 py-7 border-t border-(--rule) no-underline transition-colors hover:border-(--rule-strong)"
  >
    <div class="flex flex-col gap-4">
      <!-- Top editorial metadata strip -->
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-2.5 min-w-0">
          <span
            v-if="issueNumber"
            class="font-mono text-[11px] text-(--ink-faint)"
          >
            {{ issueNumber }}
          </span>
          <span
            v-if="announcementFlag"
            class="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-(--navy) font-medium"
          >
            <span class="w-1.5 h-1.5 rounded-full bg-(--brass)" />
            {{ primaryTag }}
          </span>
          <span
            v-else
            class="font-mono text-[11px] uppercase tracking-[0.14em] text-(--brass) font-medium"
          >
            {{ primaryTag }}
          </span>
        </div>

        <time
          v-if="formattedDate"
          :datetime="blog.timestamps.postedAt"
          class="font-mono text-[11px] text-(--ink-faint) shrink-0"
        >
          {{ formattedDate }}
        </time>
      </div>

      <!-- Optional framed photography (omitted cleanly when image is absent) -->
      <div
        v-if="blog.image"
        class="w-full aspect-[16/10] overflow-hidden bg-(--paper-soft) border border-(--rule)"
      >
        <img
          :src="blog.image"
          :alt="blog.title"
          loading="lazy"
          class="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        >
      </div>

      <!-- Serif headline & readable sans excerpt -->
      <div class="flex flex-col gap-2.5">
        <h3 :class="[fontStyles.cardTitle, 'group-hover:text-(--navy) transition-colors']">
          {{ blog.title }}
        </h3>
        <p :class="fontStyles.cardBody">
          {{ excerpt }}
        </p>
      </div>
    </div>

    <!-- Authority byline & read-time footer -->
    <div class="flex items-center justify-between gap-3 pt-1">
      <div class="flex items-center gap-2 text-xs text-(--ink-faint) min-w-0">
        <span class="font-medium text-(--ink-muted) truncate">
          {{ authorLabel }}
        </span>
        <span aria-hidden="true">·</span>
        <span class="font-mono text-[11px] shrink-0">{{ readTime }} min read</span>
      </div>

      <span class="font-mono text-[11px] uppercase tracking-[0.12em] text-(--navy) opacity-70 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all shrink-0">
        Read →
      </span>
    </div>
  </NuxtLink>
</template>
