<script setup lang="ts">
/**
 * Editorial article card supporting full-width lead and 2-column grid variants
 * with organic print-inspired aspect ratios and reading-time metadata.
 */
import type { BlogDto } from '~~/shared/types/blog'
import { estimateReadTime, formatEditorialDate, getAuthorLabel } from '~/utils/editorial'

const ASPECT_CLASSES = {
  wide: 'aspect-[16/10]',
  classic: 'aspect-[4/3]',
  portrait: 'aspect-[5/4]',
} as const

const props = defineProps<{
  blog: BlogDto
  variant: 'lead' | 'grid'
  aspectVariant?: 'wide' | 'classic' | 'portrait'
}>()

const formattedDate = computed(() => formatEditorialDate(props.blog.timestamps.postedAt))
const readTime = computed(() => estimateReadTime(props.blog.content || props.blog.description))
const primaryTag = computed(() => props.blog.tags[0] || 'Editorial')
const authorName = computed(() => getAuthorLabel(props.blog.author))
const excerpt = computed(() => props.blog.description || props.blog.content)

const mediaAspectClass = computed(() => {
  if (props.variant === 'lead') return ASPECT_CLASSES.wide
  return ASPECT_CLASSES[props.aspectVariant ?? 'classic']
})
</script>

<template>
  <article class="flex flex-col gap-4">
    <NuxtLink
      :to="`/blogs/${blog.id}`"
      class="editorial-media-link block w-full overflow-hidden bg-(--light-cream)"
      :class="mediaAspectClass"
    >
      <img
        v-if="blog.image"
        :src="blog.image"
        :alt="blog.title"
        loading="lazy"
        class="w-full h-full object-cover"
      >
      <div
        v-else
        class="w-full h-full bg-(--light-cream) border-t-2 border-(--gold) p-6 flex flex-col justify-between"
      >
        <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--dark-blue-soft)">
          {{ primaryTag }}
        </span>
        <span class="font-[Helvetica] text-xl lg:text-2xl leading-tight text-(--dark-blue) line-clamp-2">
          {{ blog.title }}
        </span>
      </div>
    </NuxtLink>

    <div class="flex flex-wrap items-center gap-2 text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.14em] text-(--dark-grey)">
      <time v-if="formattedDate" :datetime="blog.timestamps.postedAt">
        {{ formattedDate }}
      </time>
      <span aria-hidden="true" class="text-(--gold)">·</span>
      <span class="text-(--dark-blue-soft)">
        {{ primaryTag }}
      </span>
      <span aria-hidden="true" class="text-(--light-grey)">·</span>
      <span>{{ readTime }}</span>
      <template v-if="variant === 'lead'">
        <span aria-hidden="true" class="text-(--light-grey)">·</span>
        <span>{{ authorName }}</span>
      </template>
    </div>

    <h3
      :class="
        variant === 'lead'
          ? 'font-[Helvetica] text-2xl sm:text-3xl lg:text-[2.25rem] leading-[1.12] tracking-[-0.02em] text-(--dark-blue)'
          : 'font-[Inter-SemiBold] text-xl lg:text-[1.4rem] leading-[1.28] text-(--black)'
      "
    >
      <NuxtLink :to="`/blogs/${blog.id}`" class="editorial-link text-inherit">
        {{ blog.title }}
      </NuxtLink>
    </h3>

    <p
      class="font-[Inter-Regular] text-(--dark-grey) leading-relaxed line-clamp-3"
      :class="variant === 'lead' ? 'text-base max-w-prose' : 'text-[15px]'"
    >
      {{ excerpt }}
    </p>

    <div class="pt-1">
      <NuxtLink :to="`/blogs/${blog.id}`" class="editorial-cta-link">
        {{ variant === 'lead' ? 'Read Article' : 'Read More' }}
      </NuxtLink>
    </div>
  </article>
</template>
