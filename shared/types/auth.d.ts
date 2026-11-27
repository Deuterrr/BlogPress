/** Type augmentation for nuxt-auth-utils session user payloads. */
declare module '#auth-utils' {
  interface User {
    id: string
    email: string
    displayName: string | null
    avatarUrl: string | null
  }
}

export {}
