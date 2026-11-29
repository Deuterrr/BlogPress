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
      title: 'Blogpress',
      htmlAttrs: {
        lang: 'en',
      },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: 'Discover fresh perspectives and stay informed with BlogPress.',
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
