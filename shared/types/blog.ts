/** Shared domain DTOs and fetch-state constants used across Nuxt and Nitro. */

export const FetchStatus = {
  IDLE: 'IDLE',
  LOADING: 'LOADING',
  SUCCESS: 'SUCCESS',
  EMPTY: 'EMPTY',
  CONNECTION_ERROR: 'CONNECTION_ERROR',
  UNKNOWN_ERROR: 'UNKNOWN_ERROR',
} as const

export type FetchStatusValue = (typeof FetchStatus)[keyof typeof FetchStatus]

export interface TagDto {
  id: string
  name: string
  slug: string
}

export interface BlogAuthorDto {
  id: string
  email: string
  displayName: string | null
}

export interface BlogTimestampsDto {
  postedAt: string // UTC ISO-8601
  editedAt: string // UTC ISO-8601
  // Null for active articles; non-null records are excluded from public reads.
  deletedAt: string | null
}

export interface BlogDto {
  id: string
  title: string
  description: string
  content: string
  image: string
  tags: string[]
  author: BlogAuthorDto
  timestamps: BlogTimestampsDto
}

export interface UserProfileDto {
  id: string
  email: string
  displayName: string | null
  avatarUrl: string | null
  createdAt: string // UTC ISO-8601
}

export interface HealthResponseDto {
  status: 'ok' | 'degraded'
  database: 'connected' | 'unconfigured' | 'error'
  timestamp: string // UTC ISO-8601
  message?: string
}
