<script setup lang="ts">
/**
 * Sticky curtain-reveal hero showcase cycling up to five featured dispatches.
 * Keeps desktop hero fixed beneath the sliding white content sheet while
 * stacking naturally on smaller viewports.
 */
import type { BlogDto } from '~~/shared/types/blog'
import { estimateReadTime, formatEditorialDate, getAuthorLabel } from '~/utils/editorial'

const AUTOPLAY_INTERVAL_MS = 5000 // Pause before advancing to next featured story

const props = defineProps<{
  blogs: BlogDto[]
}>()

const slides = computed(() => props.blogs.slice(0, 5))
const activeIndex = ref(0)
const isPaused = ref(false)
const prefersReducedMotion = ref(false)
let autoplayTimer: ReturnType<typeof setInterval> | undefined
let touchStartX = 0
let touchStartY = 0

const activeSlide = computed(() => slides.value[activeIndex.value] ?? null)

const formatSlideNumber = (idx: number) => String(idx + 1).padStart(2, '0')

const nextSlide = () => {
  if (slides.value.length <= 1) return
  activeIndex.value = (activeIndex.value + 1) % slides.value.length
}

const prevSlide = () => {
  if (slides.value.length <= 1) return
  activeIndex.value = (activeIndex.value - 1 + slides.value.length) % slides.value.length
}

const goToSlide = (idx: number) => {
  if (idx < 0 || idx >= slides.value.length) return
  activeIndex.value = idx
}

const handleTouchStart = (event: TouchEvent) => {
  const touch = event.changedTouches[0]
  if (!touch) return
  touchStartX = touch.clientX
  touchStartY = touch.clientY
  isPaused.value = true
}

const handleTouchEnd = (event: TouchEvent) => {
  const touch = event.changedTouches[0]
  isPaused.value = false
  if (!touch) return
  const dx = touch.clientX - touchStartX
  const dy = touch.clientY - touchStartY
  // Only trigger slide change on deliberate horizontal swipes (>= 40px).
  if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
    if (dx < 0) {
      nextSlide()
    } else {
      prevSlide()
    }
  }
}

const handleKeydown = (event: KeyboardEvent) => {
  if (event.key === 'ArrowRight') {
    event.preventDefault()
    nextSlide()
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    prevSlide()
  }
}

const scrollToLatest = () => {
  const target = document.getElementById('latest-stories')
  if (!target) return
  target.scrollIntoView({
    behavior: prefersReducedMotion.value ? 'auto' : 'smooth',
  })
}

const startAutoplay = () => {
  clearInterval(autoplayTimer)
  if (prefersReducedMotion.value || isPaused.value || slides.value.length <= 1) {
    return
  }
  autoplayTimer = setInterval(nextSlide, AUTOPLAY_INTERVAL_MS)
}

watch([slides, isPaused, prefersReducedMotion], () => {
  if (activeIndex.value >= slides.value.length) {
    activeIndex.value = 0
  }
  startAutoplay()
})

onMounted(() => {
  prefersReducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  startAutoplay()
})

onBeforeUnmount(() => {
  clearInterval(autoplayTimer)
})
</script>

<template>
  <!-- Sticky z-0 stage allows #latest-stories (z-10) to glide over it like a curtain on mobile & desktop. -->
  <section
    v-if="activeSlide"
    aria-roledescription="carousel"
    aria-label="Featured dispatches"
    class="sticky top-16 md:top-20 z-0 min-h-[calc(100svh-4rem)] md:min-h-[calc(100svh-5rem)] bg-(--white) border-l-4 lg:border-l-8 border-l-(--gold) flex flex-col justify-between"
    @mouseenter="isPaused = true"
    @mouseleave="isPaused = false"
    @focusin="isPaused = true"
    @focusout="isPaused = false"
    @keydown="handleKeydown"
    @touchstart.passive="handleTouchStart"
    @touchend.passive="handleTouchEnd"
  >
    <div class="w-full px-6 md:px-10 py-5 md:py-10 flex-1 flex flex-col justify-between gap-5 md:gap-8">
      <!-- Top editorial metadata strip -->
      <div class="flex flex-wrap items-center justify-between gap-4 border-b border-(--light-grey) pb-3 md:pb-4">
        <div class="flex flex-wrap items-center gap-3 text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.16em]">
          <span class="text-(--dark-blue)">
            {{ activeSlide.tags[0] || 'Featured Dispatch' }}
          </span>
          <span aria-hidden="true" class="text-(--gold)">/</span>
          <time :datetime="activeSlide.timestamps.postedAt" class="text-(--dark-grey)">
            {{ formatEditorialDate(activeSlide.timestamps.postedAt) }}
          </time>
          <span aria-hidden="true" class="hidden sm:inline text-(--light-grey)">·</span>
          <span class="hidden sm:inline text-(--dark-grey)">
            {{ getAuthorLabel(activeSlide.author) }}
          </span>
          <span aria-hidden="true" class="hidden md:inline text-(--light-grey)">·</span>
          <span class="hidden md:inline text-(--dark-blue-soft)">
            {{ estimateReadTime(activeSlide.content || activeSlide.description) }}
          </span>
        </div>

        <div class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--dark-grey)">
          Issue {{ formatSlideNumber(activeIndex) }} / {{ formatSlideNumber(slides.length - 1) }}
        </div>
      </div>

      <!-- Asymmetric 12-column editorial feature split -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 md:gap-8 lg:gap-12 items-center my-auto">
        <div class="lg:col-span-5 flex flex-col items-start gap-3.5 md:gap-5 order-2 lg:order-1">
          <h1 class="font-[Helvetica] text-2xl sm:text-4xl lg:text-[3.1rem] leading-[1.06] md:leading-[1.04] tracking-[-0.03em] text-(--dark-blue)">
            <NuxtLink
              :to="`/blogs/${activeSlide.id}`"
              class="editorial-link text-inherit"
            >
              {{ activeSlide.title }}
            </NuxtLink>
          </h1>

          <p class="font-[Inter-Regular] text-sm sm:text-base leading-relaxed text-(--dark-grey) line-clamp-2 sm:line-clamp-3 max-w-prose">
            {{ activeSlide.description || activeSlide.content }}
          </p>

          <NuxtLink :to="`/blogs/${activeSlide.id}`" class="editorial-btn mt-1">
            <span>Read Dispatch</span>
            <span class="editorial-btn-arrow" aria-hidden="true">→</span>
          </NuxtLink>
        </div>

        <!-- Crossfade visual stage; hero photography stays vivid without grayscale hover. -->
        <div class="lg:col-span-7 order-1 lg:order-2 flex flex-col gap-2.5">
          <div class="relative w-full h-[30svh] sm:h-[38svh] lg:h-[56vh] overflow-hidden bg-(--light-cream)">
            <NuxtLink
              v-for="(slide, idx) in slides"
              :key="slide.id"
              :to="`/blogs/${slide.id}`"
              :aria-hidden="idx !== activeIndex"
              :tabindex="idx === activeIndex ? 0 : -1"
              class="block absolute inset-0 w-full h-full no-underline transition-opacity duration-700 ease-linear motion-reduce:transition-none"
              :class="idx === activeIndex ? 'opacity-100 z-10 pointer-events-auto' : 'opacity-0 z-0 pointer-events-none'"
            >
              <img
                v-if="slide.image"
                :src="slide.image"
                :alt="slide.title"
                class="w-full h-full object-cover"
              >
              <div
                v-else
                class="w-full h-full bg-(--light-cream) border-t-4 border-(--gold) p-8 lg:p-12 flex flex-col justify-between"
              >
                <div class="flex items-center justify-between">
                  <span class="text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.2em] text-(--dark-blue-soft)">
                    {{ slide.tags[0] || 'Campus Issue' }}
                  </span>
                  <span class="font-[Helvetica] text-2xl text-(--dark-blue)">BP</span>
                </div>
                <p class="font-[Helvetica] text-2xl sm:text-3xl lg:text-4xl leading-[1.1] tracking-[-0.02em] text-(--dark-blue) line-clamp-3 max-w-xl">
                  {{ slide.title }}
                </p>
              </div>
            </NuxtLink>
          </div>

          <div class="hidden lg:flex items-center justify-between text-[11px] font-[Inter-Regular] uppercase tracking-[0.14em] text-(--dark-grey)">
            <span>Fig. {{ formatSlideNumber(activeIndex) }} — {{ activeSlide.tags[0] || 'Featured Dispatch' }}</span>
            <span>{{ getAuthorLabel(activeSlide.author) }}</span>
          </div>
        </div>
      </div>

      <!-- Bottom carousel controls and quiet scroll cue -->
      <div class="flex flex-wrap items-center justify-between gap-4 border-t border-(--light-grey) pt-4">
        <div class="flex items-center gap-4">
          <div v-if="slides.length > 1" class="flex items-center gap-2">
            <button
              type="button"
              aria-label="Previous featured dispatch"
              class="w-9 h-9 flex items-center justify-center border border-(--light-grey) text-(--dark-blue) hover:border-(--dark-blue) transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
              @click="prevSlide"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              aria-label="Next featured dispatch"
              class="w-9 h-9 flex items-center justify-center border border-(--light-grey) text-(--dark-blue) hover:border-(--dark-blue) transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
              @click="nextSlide"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>

          <div
            v-if="slides.length > 1"
            role="tablist"
            aria-label="Featured dispatch slides"
            class="flex items-center gap-2"
          >
            <button
              v-for="(slide, idx) in slides"
              :key="slide.id"
              type="button"
              role="tab"
              :aria-selected="idx === activeIndex"
              :aria-label="`Show slide ${idx + 1}: ${slide.title}`"
              class="py-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-(--dark-blue-soft) focus-visible:outline-offset-2"
              @click="goToSlide(idx)"
            >
              <span
                class="block h-[3px] transition-all duration-300"
                :class="
                  idx === activeIndex
                    ? 'w-10 bg-(--dark-blue) border-b border-(--gold)'
                    : 'w-5 bg-(--light-grey) hover:bg-(--dark-grey)'
                "
              />
            </button>
          </div>
        </div>

        <button
          type="button"
          class="editorial-link text-[11px] font-[Inter-SemiBold] uppercase tracking-[0.16em] text-(--dark-grey) hover:text-(--dark-blue) cursor-pointer"
          @click="scrollToLatest"
        >
          Scroll to Latest <span aria-hidden="true">↓</span>
        </button>
      </div>
    </div>
  </section>
</template>
