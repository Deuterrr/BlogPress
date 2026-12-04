/**
 * In-memory sliding-window rate limiter for unauthenticated Nitro routes.
 * Bounds abuse on guest post submissions, email resends, and Cloudinary uploads.
 */
import type { H3Event } from 'h3'

const MAX_TRACKED_KEYS = 5000
const buckets = new Map<string, number[]>()

function pruneStaleBuckets(now: number, windowMs: number): void {
  if (buckets.size < MAX_TRACKED_KEYS) return

  for (const [key, timestamps] of buckets.entries()) {
    const active = timestamps.filter((ts) => now - ts < windowMs)
    if (active.length === 0) {
      buckets.delete(key)
    } else {
      buckets.set(key, active)
    }
  }
}

/**
 * Enforces a per-IP sliding window limit for the given bucket.
 * Throws HTTP 429 when the client exceeds `max` requests inside `windowMs`.
 */
export function enforceRateLimit(
  event: H3Event,
  options: { bucket: string; max: number; windowMs: number },
): void {
  const ip = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  const key = `${options.bucket}:${ip}`
  const now = Date.now()
  const cutoff = now - options.windowMs

  pruneStaleBuckets(now, options.windowMs)

  const recent = (buckets.get(key) ?? []).filter((ts) => ts > cutoff)
  if (recent.length >= options.max) {
    throw createError({
      statusCode: 429,
      statusMessage: 'Too many requests. Please wait a few minutes and try again.',
    })
  }

  recent.push(now)
  buckets.set(key, recent)
}
