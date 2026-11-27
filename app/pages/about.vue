<script setup lang="ts">
/** Editorial About page preserving the newspaper column dividers and staggered light-blue gallery. */
import * as fontStyles from '~/utils/fontStyles'
</script>

<template>
  <div class="flex flex-col w-full">
    <section class="h-full w-full lg:w-[80%] flex my-14 px-6 lg:mx-12 lg:px-0 flex-col lg:flex-row box-border gap-4">
      <div class="flex flex-col box-border gap-6">
        <h1 :class="fontStyles.bodyHeader">
          ABOUT
        </h1>
        <h2 :class="fontStyles.bodyTitle">
          Our Story
        </h2>
        <p :class="fontStyles.bodyText">
          <span :class="fontStyles.bodyTextBold">CIKARANG, TEAM DEVELOPMENT - </span>
          Blogpress was founded to revive the spirit of traditional college newsletters in a digital space.
          We wanted to build something familiar yet fresh, a place where important updates, student voices, and campus stories can live together.
          By using a blog format, we combine the depth and structure of newsletters with the convenience and reach of modern web publishing.
        </p>
        <p :class="fontStyles.bodyText">
          This platform serves as a digital bulletin board for our entire college community.
          Whether it's academic highlights, event recaps, personal reflections, or department news, Blogpress ensures that no information gets lost.
        </p>
      </div>
      <div class="hidden lg:block border-r border-(--black)" />
      <div class="flex-2 flex flex-col gap-3 bg-(--light-blue)">
        <div class="flex flex-col box-border gap-2 min-h-80">
          <div class="w-full lg:w-160 h-120" />
        </div>
      </div>
    </section>

    <section class="h-full flex my-14 mx-6 lg:mx-12 flex-row box-border gap-4 overflow-x-auto no-scrollbar">
      <div class="flex-2 flex flex-row gap-3">
        <div class="w-84 h-110 shrink-0 bg-(--light-blue)" />
        <div class="w-84 h-80 shrink-0 bg-(--light-blue)" />
        <div class="w-84 h-94 shrink-0 bg-(--light-blue)" />
        <div class="w-84 h-60 shrink-0 bg-(--light-blue)" />
      </div>
    </section>

    <section class="h-fit flex my-14 pb-42 mx-6 lg:mx-12 flex-col lg:flex-row box-border gap-4">
      <div class="flex-2 flex flex-col gap-3 bg-(--light-blue)">
        <div class="w-full lg:w-120 h-80" />
      </div>
      <div class="hidden lg:block border-r border-(--black)" />
      <div class="flex flex-col box-border gap-6 h-full">
        <h2 :class="fontStyles.bodyTitle">
          Vision and Mission
        </h2>
        <div class="flex flex-col md:flex-row gap-4 h-full">
          <p :class="fontStyles.bodyText">
            <span :class="fontStyles.bodyTextBold">CIKARANG, TEAM DEVELOPMENT - </span>
            Our vision is to be the go-to source of trustworthy, relevant, and engaging information for our college community.
            We aim to create a lasting platform that reflects the diversity, energy, and growth happening on campus every day.
          </p>
          <div class="hidden md:block border-r border-(--black)" />
          <p :class="fontStyles.bodyText">
            Our mission is to make information accessible, preserve student and staff contributions, and encourage open communication.
            We are committed to delivering clear, well-organized content while fostering a culture of storytelling, collaboration, and shared knowledge within the academic environment.
          </p>
        </div>
      </div>
    </section>
  </div>
</template>
