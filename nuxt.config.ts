import tailwindcss from '@tailwindcss/vite'

/**
 * Nuxt 4 fullstack configuration for BlogPress.
 * Keeps database, auth, and media secrets strictly inside server-only runtimeConfig.
 */
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@nuxt/eslint',
    'nuxt-auth-utils',
  ],

  css: ['~/assets/css/main.css'],

  app: {
    head: {
      title: 'Blogpress — Campus Wall Magazine',
      htmlAttrs: {
        lang: 'en',
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: 'Official campus notices, student dispatches, and informatics updates in a curated digital wall magazine.',
        },
      ],
      // Free OFL Google Fonts pairing for the Swiss Gallery Index editorial system:
      // Instrument Serif (display), Inter (UI/body), and IBM Plex Mono (tabular metadata).
      link: [
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Instrument+Serif:ital@0;1&family=Inter:wght@300;400;500;600&display=swap',
        },
      ],
    },
  },

  // Uses Tailwind CSS v4 Vite plugin directly so legacy v4 CSS variable syntax
  // ports cleanly without rewriting theme utilities.
  vite: {
    plugins: [tailwindcss()],
  },

  // SECURITY: All credentials remain server-only; never expose DB URIs,
  // session secrets, or media keys under runtimeConfig.public.
  runtimeConfig: {
    databaseUrl: process.env.DATABASE_URL ?? '',
    cloudinaryCloudName: process.env.CLOUDINARY_CLOUD_NAME ?? '',
    cloudinaryApiKey: process.env.CLOUDINARY_API_KEY ?? '',
    cloudinaryApiSecret: process.env.CLOUDINARY_API_SECRET ?? '',
    public: {},
  },
})
