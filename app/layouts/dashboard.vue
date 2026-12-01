<script setup lang="ts">
/**
 * Self-contained dashboard layout combining Sidebar, Topbar, and Footer.
 * Pairs a viewport-fixed desktop sidebar with a single document-level scroll
 * container so short pages never show stray or double scrollbars.
 */
const sidebarOpen = ref(false)
</script>

<template>
  <div class="min-h-screen w-full bg-(--paper) text-(--ink)">
    <DashboardSidebar
      :open="sidebarOpen"
      @close="sidebarOpen = false"
    />

    <div class="min-h-screen lg:pl-64 flex flex-col min-w-0">
      <DashboardTopbar @toggle-sidebar="sidebarOpen = !sidebarOpen" />

      <main class="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 min-w-0">
        <div class="max-w-6xl mx-auto min-w-0">
          <slot />
        </div>
      </main>

      <DashboardFooter />
    </div>
  </div>
</template>
