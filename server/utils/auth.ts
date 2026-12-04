/**
 * Server-side HTTP-only JWT cookie management and RBAC authorization guards.
 * Centralizes request-scoped user resolution with credential fields stripped.
 */
import { eq } from 'drizzle-orm'
import type { H3Event } from 'h3'
import { getDb, schema } from '../db'
import {
  AUTH_COOKIE_NAME,
  AUTH_TOKEN_TTL_SECONDS,
  verifyAuthToken,
} from './jwt'
import type {
  ApprovalStatus,
  AuthorCategory,
  UserProfileDto,
  UserRole,
} from '~~/shared/types/blog'

// SECURITY: Never project passwordHash into public or session user DTOs.
export const USER_PUBLIC_COLUMNS = {
  id: true,
  email: true,
  displayName: true,
  avatarUrl: true,
  role: true,
  approvalStatus: true,
  isVerified: true,
  authorCategory: true,
  organizationName: true,
  createdAt: true,
} as const

// Drizzle insert/update `.returning()` requires column refs rather than booleans.
export const USER_RETURNING_FIELDS = {
  id: schema.users.id,
  email: schema.users.email,
  displayName: schema.users.displayName,
  avatarUrl: schema.users.avatarUrl,
  role: schema.users.role,
  approvalStatus: schema.users.approvalStatus,
  isVerified: schema.users.isVerified,
  authorCategory: schema.users.authorCategory,
  organizationName: schema.users.organizationName,
  createdAt: schema.users.createdAt,
} as const

export interface PublicUserRow {
  id: string
  email: string
  displayName: string | null
  avatarUrl: string | null
  role: UserRole
  approvalStatus: ApprovalStatus
  isVerified: boolean
  authorCategory: AuthorCategory | null
  organizationName: string | null
  createdAt: Date
}

export function serializeUserProfile(row: PublicUserRow): UserProfileDto {
  return {
    id: row.id,
    email: row.email,
    displayName: row.displayName,
    avatarUrl: row.avatarUrl,
    role: row.role,
    approvalStatus: row.approvalStatus,
    isVerified: row.isVerified,
    authorCategory: row.authorCategory,
    organizationName: row.organizationName,
    createdAt: row.createdAt.toISOString(),
  }
}

export function setAuthCookie(event: H3Event, token: string): void {
  setCookie(event, AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: !import.meta.dev,
    path: '/',
    maxAge: AUTH_TOKEN_TTL_SECONDS,
  })
}

export function clearAuthCookie(event: H3Event): void {
  deleteCookie(event, AUTH_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'lax',
    secure: !import.meta.dev,
    path: '/',
  })
}

/**
 * Resolves the authenticated user from the httpOnly JWT cookie, memoized per request.
 * Clears stale or revoked cookies automatically when verification or approval fails.
 */
export async function getAuthUser(event: H3Event): Promise<UserProfileDto | null> {
  if (event.context._authResolved) {
    return (event.context._authUser as UserProfileDto | null) ?? null
  }

  const token = getCookie(event, AUTH_COOKIE_NAME)
  if (!token) {
    event.context._authResolved = true
    event.context._authUser = null
    return null
  }

  const payload = await verifyAuthToken(token)
  if (!payload) {
    clearAuthCookie(event)
    event.context._authResolved = true
    event.context._authUser = null
    return null
  }

  const db = getDb()
  const user = await db.query.users.findFirst({
    where: eq(schema.users.id, payload.sub),
    columns: USER_PUBLIC_COLUMNS,
  })

  // SECURITY: Immediately invalidate sessions for deleted, pending, or rejected accounts.
  if (!user || user.approvalStatus !== 'approved') {
    clearAuthCookie(event)
    event.context._authResolved = true
    event.context._authUser = null
    return null
  }

  const profile = serializeUserProfile(user)
  event.context._authResolved = true
  event.context._authUser = profile
  return profile
}

/**
 * Requires an authenticated, approved user or throws HTTP 401.
 */
export async function requireAuth(event: H3Event): Promise<UserProfileDto> {
  const user = await getAuthUser(event)
  if (!user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Authentication required.',
    })
  }
  return user
}

/**
 * Requires an authenticated user holding one of the permitted roles or throws HTTP 403.
 */
export async function requireRole(
  event: H3Event,
  roles: readonly UserRole[],
): Promise<UserProfileDto> {
  const user = await requireAuth(event)
  if (!roles.includes(user.role)) {
    throw createError({
      statusCode: 403,
      statusMessage: 'You do not have permission to perform this action.',
    })
  }
  return user
}
