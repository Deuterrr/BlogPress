<script setup lang="ts">
/**
 * Floating Warm Broadsheet navigation sheet teleported above page chrome.
 * Anchors full-width from the left on mobile and floats on the right on desktop,
 * keeping clear of the top and right viewport corners with a heritage-navy veil.
 */
import * as fontStyles from '~/utils/fontStyles'

export interface NavItem {
  label: string
  to: string
}

export interface MediaLink {
  label: string
  href: string
  display: string
  icon: 'email' | 'instagram' | 'x'
}

const props = defineProps<{
  open: boolean
  navItems: readonly NavItem[]
  mediaLinks: readonly MediaLink[]
  isActive: (path: string) => boolean
}>()

const emit = defineEmits<{
  close: [restoreFocus: boolean]
}>()

const panelRef = ref<HTMLElement | null>(null)
const closeButtonRef = ref<HTMLButtonElement | null>(null)

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

// Enforce modal dialog keyboard behavior: Escape dismisses back to the
// trigger, and Tab wraps strictly within the floating panel.
const handleKeydown = (event: KeyboardEvent) => {
  if (!props.open) return

  if (event.key === 'Escape') {
    event.preventDefault()
    emit('close', true)
    return
  }

  if (event.key !== 'Tab' || !panelRef.value) return

  const focusables = Array.from(
    panelRef.value.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
  )
  if (focusables.length === 0) return

  const first = focusables[0]
  const last = focusables[focusables.length - 1]
  const active = document.activeElement

  if (event.shiftKey && (active === first || !panelRef.value.contains(active))) {
    event.preventDefault()
    last?.focus()
  } else if (!event.shiftKey && active === last) {
    event.preventDefault()
    first?.focus()
  }
}

watch(
  () => props.open,
  async (isOpen) => {
    if (!import.meta.client) return

    if (isOpen) {
      window.addEventListener('keydown', handleKeydown)
      await nextTick()
      closeButtonRef.value?.focus()
    } else {
      window.removeEventListener('keydown', handleKeydown)
    }
  },
)

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener('keydown', handleKeydown)
  }
})
</script>

<template>
  <!-- ClientOnly prevents SSR Teleport hydration drift; panel is closed on initial load. -->
  <ClientOnly>
    <Teleport to="body">
      <!-- Heritage-navy dimmed veil that harmonizes with Warm Broadsheet paper -->
      <Transition name="nav-backdrop">
        <div
          v-if="open"
          class="fixed inset-0 z-50 bg-(--navy)/45 backdrop-blur-[3px]"
          aria-hidden="true"
          @click="emit('close', true)"
        />
      </Transition>

      <!-- Floating editorial sheet: full-width inset on mobile, right-floating on desktop -->
      <Transition name="nav-panel">
        <aside
          v-if="open"
          id="site-nav-panel"
          ref="panelRef"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          class="fixed z-50 top-8 bottom-3 left-3 right-3 md:top-9 md:bottom-5 md:right-9 md:left-auto lg:top-10 lg:right-14 md:w-[520px] lg:w-[580px] xl:w-[620px] md:max-w-[calc(100vw-4rem)] flex flex-col bg-(--paper) border border-(--rule-strong) shadow-[0_24px_60px_-15px_rgba(27,50,75,0.28)] overflow-hidden"
        >
          <!-- Minimalist close bar matching the masthead top bar height -->
          <div class="shrink-0 h-18 sm:h-20 flex items-center justify-end pl-10 pr-8 sm:pl-12 sm:pr-10 md:pl-14 md:pr-12 lg:pl-16 lg:pr-14">
            <button
              ref="closeButtonRef"
              type="button"
              aria-label="Close navigation menu"
              class="inline-flex items-center justify-center h-10 w-10 -mr-2 text-(--ink-muted) hover:text-(--navy) hover:bg-(--paper-soft) transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--navy)"
              @click="emit('close', true)"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.65"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M18 6 6 18" />
                <path d="m6 6 12 12" />
              </svg>
            </button>
          </div>

          <!-- Primary big editorial navigation aligned to top start with subtle optical left offset -->
          <nav
            aria-label="Primary navigation"
            class="flex-1 overflow-y-auto pl-10 pr-8 sm:pl-12 sm:pr-10 md:pl-14 md:pr-12 lg:pl-16 lg:pr-14 pt-2 pb-6 flex flex-col justify-start"
          >
            <ul class="flex flex-col divide-y divide-(--rule)">
              <li
                v-for="(item, index) in navItems"
                :key="item.to"
                class="nav-panel-item"
                :style="{ '--nav-item-index': index }"
              >
                <NuxtLink
                  :to="item.to"
                  :aria-current="isActive(item.to) ? 'page' : undefined"
                  class="group flex items-center justify-between gap-4 py-5 sm:py-6 no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--navy)"
                  @click="emit('close', false)"
                >
                  <span
                    :class="[
                      fontStyles.panelNavDisplay,
                      'transition-all duration-200',
                      isActive(item.to)
                        ? 'text-(--navy) italic'
                        : 'text-(--ink) group-hover:text-(--navy) group-hover:italic group-hover:translate-x-1',
                    ]"
                  >
                    {{ item.label }}
                  </span>

                  <span
                    v-if="isActive(item.to)"
                    class="w-2 h-2 rounded-full bg-(--brass) shrink-0"
                    aria-hidden="true"
                  />
                  <span
                    v-else
                    class="font-mono text-lg text-(--ink-faint) opacity-55 md:opacity-0 md:-translate-x-1.5 group-hover:opacity-100 group-hover:translate-x-0 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 group-hover:text-(--navy) transition-all duration-200 shrink-0"
                    aria-hidden="true"
                  >
                    →
                  </span>
                </NuxtLink>
              </li>
            </ul>
          </nav>

          <!-- Compact Media colophon lifted by the top-bar height with 2:1 heading-to-link rhythm -->
          <div class="shrink-0 ml-10 mr-8 sm:ml-12 sm:mr-10 md:ml-14 md:mr-12 lg:ml-16 lg:mr-14 pt-6 pb-18 sm:pb-20 border-t border-dashed border-(--rule-strong) flex flex-col gap-4">
            <span class="font-mono text-[0.65rem] uppercase tracking-[0.18em] text-(--ink-faint)">
              Media
            </span>
            <ul class="flex flex-col gap-2">
              <li v-for="media in mediaLinks" :key="media.label">
                <a
                  :href="media.href"
                  class="group inline-flex items-center gap-2 font-mono text-[0.78rem] tracking-[0.02em] text-(--ink-muted) hover:text-(--navy) transition-colors no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--navy)"
                  @click="media.href === '#' ? $event.preventDefault() : undefined"
                >
                  <svg
                    v-if="media.icon === 'email'"
                    xmlns="http://www.w3.org/2000/svg"
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.75"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    class="text-(--brass) shrink-0"
                    aria-hidden="true"
                  >
                    <rect width="20" height="16" x="2" y="4" rx="1" />
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                  </svg>
                  <svg
                    v-else-if="media.icon === 'instagram'"
                    xmlns="http://www.w3.org/2000/svg"
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.75"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    class="text-(--brass) shrink-0"
                    aria-hidden="true"
                  >
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                  <svg
                    v-else
                    xmlns="http://www.w3.org/2000/svg"
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.75"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    class="text-(--brass) shrink-0"
                    aria-hidden="true"
                  >
                    <path d="M4 4l11.733 16h4.267l-11.733 -16z" />
                    <path d="M4 20l6.768 -6.768m2.46 -2.46l6.772 -6.772" />
                  </svg>
                  <span>{{ media.display }}</span>
                  <span
                    class="text-[0.7rem] text-(--ink-faint) group-hover:text-(--navy) group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                    aria-hidden="true"
                  >
                    ↗
                  </span>
                </a>
              </li>
            </ul>
          </div>
        </aside>
      </Transition>
    </Teleport>
  </ClientOnly>
</template>
