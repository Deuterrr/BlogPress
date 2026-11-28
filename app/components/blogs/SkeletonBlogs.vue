<template>
  <div class="flex flex-col border-t border-(--rule)" aria-busy="true" aria-label="Loading dispatches">
    <div
      v-for="row in 4"
      :key="row"
      class="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-6 py-8 border-b border-(--rule) animate-pulse"
    >
      <div class="md:col-span-3 flex flex-col gap-2">
        <div class="h-3 w-8 bg-(--surface-subtle)" />
        <div class="h-3 w-24 bg-(--surface-subtle)" />
      </div>
      <div class="md:col-span-6 flex flex-col gap-3">
        <div class="h-7 w-4/5 bg-(--surface-subtle)" />
        <div class="h-4 w-full bg-(--surface-subtle)" />
        <div class="h-4 w-2/3 bg-(--surface-subtle)" />
      </div>
      <div class="md:col-span-3 flex flex-col md:items-end gap-2">
        <div class="h-3.5 w-28 bg-(--surface-subtle)" />
        <div class="h-3 w-24 bg-(--surface-subtle)" />
      </div>
    </div>
  </div>
</template>
