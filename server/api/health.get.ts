/**
 * Health check endpoint verifying Nitro availability and Neon Serverless DB connectivity.
 */
import { sql } from 'drizzle-orm'
import { getDb, isDatabaseConfigured } from '../db'
import type { HealthResponseDto } from '~~/shared/types/blog'

export default defineEventHandler(async (event): Promise<HealthResponseDto> => {
  const timestamp = new Date().toISOString()

  if (!isDatabaseConfigured()) {
    setResponseStatus(event, 503)
    return {
      status: 'degraded',
      database: 'unconfigured',
      timestamp,
      message: 'Set DATABASE_URL in .env to connect Neon Serverless PostgreSQL.',
    }
  }

  try {
    const db = getDb()
    await db.execute(sql`SELECT 1`)
    return {
      status: 'ok',
      database: 'connected',
      timestamp,
    }
  } catch (err) {
    console.error('Health check Neon query failed:', err)
    setResponseStatus(event, 503)
    return {
      status: 'degraded',
      database: 'error',
      timestamp,
      message: 'Unable to reach Neon PostgreSQL.',
    }
  }
})
