/**
 * Neon Serverless PostgreSQL connection factory for Nitro server handlers.
 * Lazily initializes Drizzle over Neon HTTP so builds succeed without .env.
 */
import { neon } from '@neondatabase/serverless'
import { and, eq, isNull } from 'drizzle-orm'
import { drizzle, type NeonHttpDatabase } from 'drizzle-orm/neon-http'
import * as schema from './schema'

export type BlogPressDb = NeonHttpDatabase<typeof schema>

// Soft-deleted posts stay in Neon for audit/recovery but must never surface
// in public feeds, single-post routes, or search queries.
export const ACTIVE_BLOG_FILTER = isNull(schema.blogs.deletedAt)

// Public feeds and search must exclude both soft-deleted records and
// unpublished drafts (including unverified viewer submissions).
export const PUBLIC_BLOG_FILTER = and(
  isNull(schema.blogs.deletedAt),
  eq(schema.blogs.status, 'published'),
)

let cachedDb: BlogPressDb | null = null
let cachedUrl = ''

function resolveDatabaseUrl(): string {
  const config = useRuntimeConfig()
  return (config.databaseUrl || process.env.DATABASE_URL || '').trim()
}

export function isDatabaseConfigured(): boolean {
  return resolveDatabaseUrl().length > 0
}

/**
 * Returns a cached Drizzle client bound to Neon Serverless HTTP.
 * Throws HTTP 503 if DATABASE_URL has not been configured on the server.
 */
export function getDb(): BlogPressDb {
  const url = resolveDatabaseUrl()

  if (!url) {
    throw createError({
      statusCode: 503,
      statusMessage: 'Database is not configured. Set DATABASE_URL to your Neon connection string.',
    })
  }

  if (cachedDb && cachedUrl === url) {
    return cachedDb
  }

  const sql = neon(url)
  cachedDb = drizzle(sql, { schema })
  cachedUrl = url
  return cachedDb
}

export { schema }
