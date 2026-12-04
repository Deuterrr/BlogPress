/**
 * Formatting helpers for BlogPress editorial views:
 * uppercase dates, reading-time estimation, zero-padded index numbers, and tag checks.
 */
import type { BlogDto } from '~~/shared/types/blog'

const WORDS_PER_MINUTE = 200 // Standard editorial reading speed estimate

/** Formats an ISO-8601 timestamp into concise uppercase date format (e.g. "28 NOV 2026"). */
export function formatEditorialDate(isoDate?: string | null): string {
  if (!isoDate) return ''
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) return ''

  return parsed
    .toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
    .toUpperCase()
}

/** Estimates reading duration from body text, floored at 1 minute for brief campus notices. */
export function estimateReadingTime(content?: string | null): string {
  const words = (content ?? '').trim().split(/\s+/).filter(Boolean).length
  const minutes = Math.max(1, Math.ceil(words / WORDS_PER_MINUTE))
  return `${minutes} MIN READ`
}

/** Formats a zero-based list index as a zero-padded two-digit index ("01", "02", ...). */
export function formatIndexNumber(index: number): string {
  return String(index + 1).padStart(2, '0')
}

/** Identifies official campus announcements using the canonical Announcement tag. */
export function isAnnouncementBlog(blog: Pick<BlogDto, 'tags'>): boolean {
  return blog.tags.some((tag) => tag.toLowerCase() === 'announcement')
}

/** Resolves the public editorial authority label for a dispatch author. */
export function formatAuthorLabel(blog: Pick<BlogDto, 'author'>): string {
  return blog.author.displayName?.trim() || blog.author.email || 'BlogPress Editorial'
}

/** Resolves the short dispatch summary, falling back to body copy when description is empty. */
export function getExcerpt(blog: Pick<BlogDto, 'description' | 'content'>): string {
  return blog.description?.trim() || blog.content.trim()
}
