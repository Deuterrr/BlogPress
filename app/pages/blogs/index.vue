<script setup lang="ts">
/** All Blogs catalog page preserving the Announcement and All Blogs horizontal rails. */
import * as fontStyles from '~/utils/fontStyles'

const { blogs, fetchStatus } = useBlogs('all-blogs')

const announcementBlogs = computed(() => {
  const tagged = blogs.value.filter((b) =>
    b.tags.some((t) => t.toLowerCase() === 'announcement'),
  )
  return tagged.length > 0 ? tagged : blogs.value
})
</script>

<template>
  <div class="flex flex-col w-full">
    <section class="flex flex-col pt-2 box-border w-full gap-6 min-h-80">
      <div class="flex flex-col gap-1 items-center">
        <h1 :class="fontStyles.sectionTitle">
          ANNOUNCEMENT
        </h1>
        <div class="flex flex-col w-40 gap-1">
          <div class="w-full border-b-2 border-(--dark-blue-soft)" />
        </div>
      </div>

      <BlogsHorizontalBlogsBuilder
        :fetch-status="fetchStatus"
        :blogs="announcementBlogs"
      />
    </section>

    <section class="flex flex-col pt-2 box-border w-full gap-6 min-h-80 my-10">
      <div class="flex flex-col gap-1 items-center">
        <h1 :class="fontStyles.sectionTitle">
          ALL BLOGS
        </h1>
        <div class="flex flex-col w-40 gap-1">
          <div class="w-full border-b-2 border-(--dark-blue-soft)" />
        </div>
      </div>

      <BlogsHorizontalBlogsBuilder
        :fetch-status="fetchStatus"
        :blogs="blogs"
      />
    </section>
  </div>
</template>
