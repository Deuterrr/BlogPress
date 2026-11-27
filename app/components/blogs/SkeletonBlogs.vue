<template>
  <div class="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-2 py-4" aria-busy="true" aria-label="Loading dispatches">
    <div
      v-for="item in 4"
      :key="item"
      class="py-7 border-t border-(--rule) flex flex-col gap-4 animate-pulse"
    >
      <div class="flex items-center justify-between">
        <div class="h-3 w-24 bg-(--paper-soft)" />
        <div class="h-3 w-16 bg-(--paper-soft)" />
      </div>
      <div class="h-7 w-4/5 bg-(--paper-soft)" />
      <div class="space-y-2">
        <div class="h-3.5 w-full bg-(--paper-soft)" />
        <div class="h-3.5 w-11/12 bg-(--paper-soft)" />
        <div class="h-3.5 w-2/3 bg-(--paper-soft)" />
      </div>
      <div class="flex items-center justify-between pt-2">
        <div class="h-3 w-32 bg-(--paper-soft)" />
        <div class="h-3 w-12 bg-(--paper-soft)" />
      </div>
    </div>
  </div>
</template>
