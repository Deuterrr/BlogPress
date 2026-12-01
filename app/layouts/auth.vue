<script setup lang="ts">
/**
 * Minimalist 3-zone Warm Broadsheet authentication layout.
 * Excludes public navbar and footer, rendering centered brand, step slot, and Privacy link on warm paper.
 */
</script>

<template>
  <div class="min-h-screen w-full bg-(--paper) text-(--ink) flex flex-col justify-between px-6">
    <header class="pt-12 sm:pt-16 pb-4 flex justify-center">
      <NuxtLink
        to="/"
        class="inline-flex flex-col items-center gap-1 no-underline group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--navy)"
      >
        <span class="font-serif text-[2rem] leading-none tracking-[-0.03em] text-(--navy) group-hover:text-(--ink) transition-colors">
          Blogpress
        </span>
        <span class="font-mono text-[0.62rem] uppercase tracking-[0.22em] text-(--ink-faint)">
          Wall Magazine
        </span>
      </NuxtLink>
    </header>

    <main class="w-full max-w-[400px] mx-auto my-auto py-8 overflow-x-clip">
      <slot />
    </main>

    <footer class="pb-8 pt-6 flex items-center justify-center">
      <NuxtLink
        to="/legal"
        class="font-mono text-[0.68rem] uppercase tracking-[0.12em] text-(--ink-faint) hover:text-(--navy) no-underline transition-colors"
      >
        Privacy policy
      </NuxtLink>
    </footer>
  </div>
</template>
