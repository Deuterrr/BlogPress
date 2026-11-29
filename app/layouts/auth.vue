<script setup lang="ts">
/**
 * Minimalist 3-zone borderless authentication layout matching account.offscriptstore.com.
 * Excludes public navbar and footer, rendering only centered brand, step slot, and Privacy link.
 */
</script>

<template>
  <div class="min-h-screen w-full bg-white text-[#171717] flex flex-col justify-between px-6">
    <header class="pt-12 sm:pt-16 pb-4 flex justify-center">
      <NuxtLink
        to="/"
        class="inline-flex flex-col items-center gap-1 no-underline group focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171717]"
      >
        <span class="font-serif text-[1.95rem] leading-none tracking-[-0.02em] text-[#171717] group-hover:text-(--navy) transition-colors">
          Blogpress
        </span>
        <span class="font-mono text-[0.6rem] uppercase tracking-[0.22em] text-neutral-400">
          Wall Magazine
        </span>
      </NuxtLink>
    </header>

    <main class="w-full max-w-[380px] mx-auto my-auto py-8 overflow-x-clip">
      <slot />
    </main>

    <footer class="pb-8 pt-6 flex items-center justify-center">
      <NuxtLink
        to="/legal"
        class="font-sans text-xs text-neutral-500 hover:text-[#171717] no-underline transition-colors"
      >
        Privacy policy
      </NuxtLink>
    </footer>
  </div>
</template>
