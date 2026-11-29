<script setup lang="ts">
/**
 * Self-contained dashboard layout combining new Sidebar, Topbar, and Footer components.
 * Completely independent from the public site's AppNavbar and AppFooter.
 */
const sidebarOpen = ref(false)
</script>

<template>
  <div class="min-h-screen w-full bg-(--paper) text-(--ink) flex">
    <DashboardSidebar
      :open="sidebarOpen"
      @close="sidebarOpen = false"
    />

    <div class="flex-1 min-w-0 flex flex-col">
      <DashboardTopbar @toggle-sidebar="sidebarOpen = !sidebarOpen" />

      <main class="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div class="max-w-6xl mx-auto">
          <slot />
        </div>
      </main>

      <DashboardFooter />
    </div>
  </div>
</template>
