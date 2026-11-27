/** Shared editorial formatting helpers for UTC-safe dates, reading time, and author labels. */

/**
 * Formats an ISO timestamp in UTC so SSR and client hydration output identical dates.
 */
export function formatEditorialDate(iso: string, monthStyle: 'short' | 'long' = 'short'): string {
  if (!iso) return ''
  const parsed = new Date(iso)
  if (Number.isNaN(parsed.getTime())) return ''
  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: monthStyle,
    day: 'numeric',
    timeZone: 'UTC',
  })
}

/**
 * Estimates reading time at ~200 words per minute with a 1-minute minimum floor.
 */
export function estimateReadTime(text: string): string {
  const words = text.trim().split(/\s+/).filter(Boolean).length
  const minutes = Math.max(1, Math.ceil(words / 200))
  return `${minutes} min read`
}

/**
 * Resolves the display label for an article author, falling back to email.
 */
export function getAuthorLabel(author: { displayName: string | null; email: string }): string {
  return author.displayName?.trim() || author.email
}
