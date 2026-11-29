/**
 * Neon PostgreSQL query helpers for active blog reads, search, and tag sync.
 * Centralizes soft-delete filtering and credential-stripped DTO serialization.
 */
import { and, desc, eq, ilike, inArray, or } from 'drizzle-orm'
import type { BlogPressDb } from '../db'
import { ACTIVE_BLOG_FILTER, schema } from '../db'
import type { BlogDto } from '~~/shared/types/blog'

interface RawBlogRow {
  id: string
  title: string
  description: string
  content: string
  imageUrl: string
  postedAt: Date
  editedAt: Date
  deletedAt: Date | null
  author: {
    id: string
    displayName: string | null
  }
  blogTags: Array<{
    tag: {
      name: string
    }
  }>
}

export function slugifyTag(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function serializeBlog(row: RawBlogRow): BlogDto {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    content: row.content,
    image: row.imageUrl,
    tags: row.blogTags.map((bt) => bt.tag.name),
    author: {
      id: row.author.id,
      displayName: row.author.displayName,
    },
    timestamps: {
      postedAt: row.postedAt.toISOString(),
      editedAt: row.editedAt.toISOString(),
      deletedAt: row.deletedAt ? row.deletedAt.toISOString() : null,
    },
  }
}

/**
 * Fetches all non-deleted blogs newest-first with author and tag metadata.
 */
export async function fetchActiveBlogs(db: BlogPressDb, limit = 50, offset = 0): Promise<BlogDto[]> {
  const rows = await db.query.blogs.findMany({
    where: ACTIVE_BLOG_FILTER,
    orderBy: [desc(schema.blogs.postedAt)],
    limit,
    offset,
    with: {
      author: {
        // SECURITY: Omit email from public blog projections to avoid exposing PII.
        columns: {
          id: true,
          displayName: true,
        },
      },
      blogTags: {
        with: {
          tag: {
            columns: {
              name: true,
            },
          },
        },
      },
    },
  })

  return rows.map(serializeBlog)
}

/**
 * Fetches a single non-deleted blog by UUID, returning null if missing or soft-deleted.
 */
export async function fetchActiveBlogById(db: BlogPressDb, id: string): Promise<BlogDto | null> {
  const row = await db.query.blogs.findFirst({
    where: and(eq(schema.blogs.id, id), ACTIVE_BLOG_FILTER),
    with: {
      author: {
        // SECURITY: Omit email from public blog projections to avoid exposing PII.
        columns: {
          id: true,
          displayName: true,
        },
      },
      blogTags: {
        with: {
          tag: {
            columns: {
              name: true,
            },
          },
        },
      },
    },
  })

  return row ? serializeBlog(row) : null
}

/**
 * Baseline PostgreSQL search across active blogs with optional exact tag filtering.
 * Isolated behind this utility so Elasticsearch can replace the query backend cleanly.
 */
export async function searchActiveBlogs(
  db: BlogPressDb,
  params: { query: string; tag?: string; limit: number; offset: number },
): Promise<BlogDto[]> {
  const conditions = [ACTIVE_BLOG_FILTER]

  if (params.query) {
    // Escape LIKE metacharacters so user input is treated as literal search text.
    const escaped = params.query.replace(/[%_\\]/g, '\\$&')
    const pattern = `%${escaped}%`
    const textMatch = or(
      ilike(schema.blogs.title, pattern),
      ilike(schema.blogs.description, pattern),
      ilike(schema.blogs.content, pattern),
    )
    if (textMatch) {
      conditions.push(textMatch)
    }
  }

  if (params.tag) {
    const matchedTag = await db.query.tags.findFirst({
      where: or(
        ilike(schema.tags.name, params.tag),
        ilike(schema.tags.slug, slugifyTag(params.tag)),
      ),
      columns: { id: true },
    })

    if (!matchedTag) {
      return []
    }

    const taggedLinks = await db
      .select({ blogId: schema.blogTags.blogId })
      .from(schema.blogTags)
      .where(eq(schema.blogTags.tagId, matchedTag.id))

    const blogIds = taggedLinks.map((link) => link.blogId)
    if (blogIds.length === 0) {
      return []
    }

    conditions.push(inArray(schema.blogs.id, blogIds))
  }

  const rows = await db.query.blogs.findMany({
    where: and(...conditions),
    orderBy: [desc(schema.blogs.postedAt)],
    limit: params.limit,
    offset: params.offset,
    with: {
      author: {
        // SECURITY: Omit email from public blog projections to avoid exposing PII.
        columns: {
          id: true,
          displayName: true,
        },
      },
      blogTags: {
        with: {
          tag: {
            columns: {
              name: true,
            },
          },
        },
      },
    },
  })

  return rows.map(serializeBlog)
}

/**
 * Replaces the tag associations for a blog post, upserting any new tag names.
 */
export async function syncBlogTags(db: BlogPressDb, blogId: string, tagNames: string[]): Promise<void> {
  await db.delete(schema.blogTags).where(eq(schema.blogTags.blogId, blogId))

  const normalized = Array.from(
    new Map(
      tagNames
        .map((name) => ({ name: name.trim(), slug: slugifyTag(name) }))
        .filter((item) => item.name.length > 0 && item.slug.length > 0)
        .map((item) => [item.slug, item]),
    ).values(),
  )

  for (const tagItem of normalized) {
    await db
      .insert(schema.tags)
      .values(tagItem)
      .onConflictDoNothing({ target: schema.tags.slug })

    const [stored] = await db
      .select({ id: schema.tags.id })
      .from(schema.tags)
      .where(eq(schema.tags.slug, tagItem.slug))

    if (stored) {
      await db
        .insert(schema.blogTags)
        .values({ blogId, tagId: stored.id })
        .onConflictDoNothing()
    }
  }
}
