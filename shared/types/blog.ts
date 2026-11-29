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

export type UserRole = 'super_admin' | 'author'
export type ApprovalStatus = 'pending' | 'approved' | 'rejected'
export type AuthorCategory = 'dosen' | 'organisasi' | 'mahasiswa'
export type PostStatus = 'draft' | 'published'
export type PostSource = 'author' | 'viewer'

export interface TagDto {
  id: string
  name: string
  slug: string
}

export interface BlogAuthorDto {
  // Null when the article originated from an unauthenticated viewer submission.
  id: string | null
  email: string
  displayName: string | null
  organizationName?: string | null
}

export interface BlogTimestampsDto {
  postedAt: string // UTC ISO-8601
  editedAt: string // UTC ISO-8601
  verifiedAt: string | null
  publishedAt: string | null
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
  status: PostStatus
  source: PostSource
  isVerified: boolean
  author: BlogAuthorDto
  timestamps: BlogTimestampsDto
}

export interface UserProfileDto {
  id: string
  email: string
  displayName: string | null
  avatarUrl: string | null
  role: UserRole
  approvalStatus: ApprovalStatus
  isVerified: boolean
  authorCategory: AuthorCategory | null
  organizationName: string | null
  createdAt: string // UTC ISO-8601
}

export interface AuthorApplicationDto extends UserProfileDto {
  applicationReason: string | null
  reviewedAt: string | null
}

export interface AuthSessionResponseDto {
  authenticated: boolean
  user: UserProfileDto | null
}

export interface RegisterApplicationResponseDto {
  ok: true
  status: 'pending'
  message: string
  user: UserProfileDto
}

export interface DashboardSummaryDto {
  totalPosts: number
  draftPosts: number
  publishedPosts: number
  verifiedPosts: number
  unverifiedViewerPosts: number
  pendingApplications: number
}

export interface ViewerPostSubmitResponseDto {
  ok: true
  id: string
  email: string
  deliveryMode: 'resend' | 'console'
  message: string
  devVerifyUrl?: string
}

export interface ViewerVerifyResponseDto {
  ok: true
  alreadyVerified: boolean
  postId: string
  postTitle: string
  message: string
}

export interface HealthResponseDto {
  status: 'ok' | 'degraded'
  database: 'connected' | 'unconfigured' | 'error'
  timestamp: string // UTC ISO-8601
  message?: string
}
