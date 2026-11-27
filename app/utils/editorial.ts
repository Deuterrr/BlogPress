/**
 * Pure presentation helpers for BlogPress editorial views:
 * date formatting, reading-time estimation, issue indexing, and tag checks.
 */
import type { BlogDto } from '~~/shared/types/blog'

const WORDS_PER_MINUTE = 220

export function formatEditorialDate(isoDate?: string, style: 'short' | 'long' = 'short'): string {
  if (!isoDate) return ''
  const parsed = new Date(isoDate)
  if (Number.isNaN(parsed.getTime())) return ''

  return parsed.toLocaleDateString('en-US', {
    year: 'numeric',
    month: style === 'long' ? 'long' : 'short',
    day: 'numeric',
  })
}

export function estimateReadMinutes(content: string): number {
  const words = content.trim().split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / WORDS_PER_MINUTE))
}

export function formatIssueIndex(index: number): string {
  return String(index + 1).padStart(2, '0')
}

export function isAnnouncement(blog: Pick<BlogDto, 'tags'>): boolean {
  return blog.tags.some((tag) => tag.toLowerCase() === 'announcement')
}

export function getAuthorLabel(blog: Pick<BlogDto, 'author'>): string {
  return blog.author.displayName?.trim() || blog.author.email || 'BlogPress Editorial'
}

export function getExcerpt(blog: Pick<BlogDto, 'description' | 'content'>): string {
  return blog.description?.trim() || blog.content.trim()
}
