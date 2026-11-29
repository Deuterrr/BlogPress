/**
 * Lightweight single-instance in-memory rate limiter for Nitro handlers.
 * Protects auth and media endpoints against brute-force and burst abuse.
 */

interface RateLimitEntry {
  count: number
  resetAt: number
}

export interface RateLimitOptions {
  keyPrefix: string
  maxRequests: number
  windowMs: number
}

// Caps tracked IP keys so memory stays bounded under distributed bursts.
const MAX_TRACKED_KEYS = 10_000
const rateLimitStore = new Map<string, RateLimitEntry>()

type NitroEvent = Parameters<typeof getRequestIP>[0]

function pruneExpiredEntries(now: number): void {
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetAt <= now) {
      rateLimitStore.delete(key)
    }
  }

  if (rateLimitStore.size >= MAX_TRACKED_KEYS) {
    const oldestKey = rateLimitStore.keys().next().value
    if (oldestKey !== undefined) {
      rateLimitStore.delete(oldestKey)
    }
  }
}

/**
 * Enforces a fixed-window IP rate limit on the incoming Nitro request.
 * Throws HTTP 429 with a Retry-After header when the request cap is exceeded.
 */
export function enforceRateLimit(event: NitroEvent, options: RateLimitOptions): void {
  const clientIp = getRequestIP(event, { xForwardedFor: true }) || 'unknown'
  const key = `${options.keyPrefix}:${clientIp}`
  const now = Date.now()

  const existing = rateLimitStore.get(key)
  if (existing && existing.resetAt > now) {
    if (existing.count >= options.maxRequests) {
      const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000))
      setResponseHeader(event, 'Retry-After', retryAfterSeconds)
      throw createError({
        statusCode: 429,
        statusMessage: 'Too many requests. Please try again later.',
      })
    }

    existing.count += 1
    return
  }

  if (!existing && rateLimitStore.size >= MAX_TRACKED_KEYS) {
    pruneExpiredEntries(now)
  }

  rateLimitStore.set(key, {
    count: 1,
    resetAt: now + options.windowMs,
  })
}
