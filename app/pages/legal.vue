<script setup lang="ts">
/**
 * Minimal Terms and Privacy document aligned to the shared page container,
 * pairing each section heading on the left with its copy on the right on desktop.
 */
import { pageContainer } from '~/utils/layout'

useHead({
  title: 'Terms & Privacy — Blogpress',
})
</script>

<template>
  <div :class="[pageContainer, 'py-12 sm:py-16 flex flex-col gap-12']">
    <div class="flex flex-col gap-2">
      <h1 class="font-sans text-2xl sm:text-3xl font-medium tracking-[-0.02em] text-(--ink)">
        Terms &amp; Privacy
      </h1>
      <p class="font-sans text-sm text-(--ink-faint)">
        Last updated: November 2026
      </p>
    </div>

    <section
      id="terms"
      class="scroll-mt-24 pt-10 border-t border-(--rule) grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12"
    >
      <div class="lg:col-span-4">
        <h2 class="font-sans text-lg font-semibold text-(--ink)">
          Terms
        </h2>
      </div>
      <div class="lg:col-span-8 flex flex-col gap-4 font-sans text-[0.95rem] leading-[1.75] text-(--ink-muted)">
        <p>
          Blogpress is a digital campus wall magazine operated for students, faculty, and campus
          organizations. By accessing or publishing content on this site, you agree to use it
          respectfully and solely for lawful, community-appropriate communication.
        </p>
        <p>
          Authors remain responsible for the accuracy and originality of the notices, articles, and
          images they publish. The Blogpress editorial board reserves the right to edit, unpublish,
          or remove submissions that violate campus standards, infringe copyright, or contain
          misleading information.
        </p>
        <p>
          All content is provided on an as-is basis for general campus information. We may update
          these terms or adjust site features over time without prior notice.
        </p>
      </div>
    </section>

    <section
      id="privacy"
      class="scroll-mt-24 pt-10 border-t border-(--rule) grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12"
    >
      <div class="lg:col-span-4">
        <h2 class="font-sans text-lg font-semibold text-(--ink)">
          Privacy
        </h2>
      </div>
      <div class="lg:col-span-8 flex flex-col gap-4 font-sans text-[0.95rem] leading-[1.75] text-(--ink-muted)">
        <p>
          Readers can browse, read, and search Blogpress without creating an account. We do not sell
          personal information or run third-party advertising trackers on this site.
        </p>
        <p>
          If you register as a contributor or editor, we collect only the details needed to manage
          your account and attribute published posts—such as your display name, email address, and
          session cookie. Uploaded article media and post records are stored using our database and
          media hosting providers solely to serve the site.
        </p>
        <p>
          To request a correction, content takedown, or deletion of your account information, reach
          out to us at
          <a
            href="mailto:contact@blogpress.com"
            class="text-(--ink) underline underline-offset-4 hover:text-(--navy) transition-colors"
          >
            contact@blogpress.com</a>.
        </p>
      </div>
    </section>
  </div>
</template>
