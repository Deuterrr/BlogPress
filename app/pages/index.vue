<script setup lang="ts">
/**
 * Home editorial page preserving the gold left gutter, warm cream
 * Announcement/Figure sidebar, and horizontal Latest blogs rail.
 */
import * as fontStyles from '~/utils/fontStyles'
import { mainContentLayout } from '~/utils/layout'

const { blogs, fetchStatus } = useBlogs('home-blogs')

const announcements = computed(() =>
  blogs.value.filter((b) =>
    b.tags.some((t) => t.toLowerCase() === 'announcement'),
  ),
)
</script>

<template>
  <div :class="[mainContentLayout, 'max-w-screen flex flex-col lg:flex-row min-h-50 flex-1']">
    <aside class="w-full lg:w-[380px] shrink-0">
      <div class="h-full flex flex-col box-border gap-4 bg-(--light-cream) px-6 pb-8">
        <section class="flex flex-col gap-3">
          <div class="flex flex-col gap-[4px] pb-2 pt-3">
            <h1 :class="fontStyles.sectionTitle">
              ANNOUNCEMENT
            </h1>
          </div>
          <div class="flex flex-col box-border gap-4 min-h-140">
            <NuxtLink
              v-for="item in announcements.slice(0, 3)"
              :key="item.id"
              :to="`/blogs/${item.id}`"
              class="flex flex-col gap-1 border-b border-(--gold) pb-3 no-underline group"
            >
              <h2 :class="[fontStyles.bodyTextBold, 'text-(--dark-blue) group-hover:underline']">
                {{ item.title }}
              </h2>
              <p :class="[fontStyles.caption, 'text-(--dark-grey)']">
                {{ item.description }}
              </p>
            </NuxtLink>
          </div>
        </section>

        <section class="flex flex-col gap-3">
          <div class="flex flex-col gap-[4px] pt-3 pb-2">
            <h1 :class="fontStyles.sectionTitle">
              FIGURE
            </h1>
          </div>
          <div class="flex flex-col box-border gap-2 min-h-80" />
        </section>
      </div>
    </aside>

    <section class="flex-1 min-w-0">
      <div class="flex-1 basis-0 flex flex-col pt-3 box-border gap-6 pb-12">
        <div class="flex flex-col gap-1 items-center">
          <h1 :class="fontStyles.sectionTitle">
            LATEST
          </h1>
          <div class="flex flex-col w-40 gap-1">
            <div class="w-full border-b-2 border-(--gold)" />
          </div>
        </div>

        <BlogsHorizontalBlogsBuilder
          :fetch-status="fetchStatus"
          :blogs="blogs"
        />
      </div>
    </section>
  </div>
</template>
