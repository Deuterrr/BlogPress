/**
 * Neon PostgreSQL query helpers for public blog reads, role-scoped dashboard queries,
 * search, and tag sync. Centralizes soft-delete and publish-status filtering.
 */
import { and, desc, eq, ilike, inArray, or } from 'drizzle-orm'
import type { BlogPressDb } from '../db'
import { ACTIVE_BLOG_FILTER, PUBLIC_BLOG_FILTER, schema } from '../db'
import type { BlogDto, PostSource, PostStatus, UserRole } from '~~/shared/types/blog'

interface RawBlogRow {
  id: string
  title: string
  description: string
  content: string
  imageUrl: string
  status: PostStatus
  source: PostSource
  isVerified: boolean
  submitterName: string | null
  submitterEmail: string | null
  submitterOrg: string | null
  postedAt: Date
  editedAt: Date
  verifiedAt: Date | null
  publishedAt: Date | null
  deletedAt: Date | null
  author: {
    id: string
    email: string
    displayName: string | null
    organizationName: string | null
  } | null
  blogTags: Array<{
    tag: {
      name: string
    }
  }>
}

const BLOG_WITH_RELATIONS = {
  author: {
    columns: {
      id: true,
      email: true,
      displayName: true,
      organizationName: true,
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
} as const

export function slugifyTag(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export function serializeBlog(row: RawBlogRow): BlogDto {
  // Guest viewer posts lack a user row, so project submitter metadata cleanly
  // into the shared BlogAuthorDto shape without leaking account internals.
  const author = row.author
    ? {
        id: row.author.id,
        email: row.author.email,
        displayName: row.author.displayName,
        organizationName: row.author.organizationName ?? null,
      }
    : {
        id: null,
        email: row.submitterEmail ?? '',
        displayName: row.submitterName ?? 'Campus Contributor',
        organizationName: row.submitterOrg ?? null,
      }

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    content: row.content,
    image: row.imageUrl,
    tags: row.blogTags.map((bt) => bt.tag.name),
    status: row.status,
    source: row.source,
    isVerified: row.isVerified,
    author,
    timestamps: {
      postedAt: row.postedAt.toISOString(),
      editedAt: row.editedAt.toISOString(),
      verifiedAt: row.verifiedAt ? row.verifiedAt.toISOString() : null,
      publishedAt: row.publishedAt ? row.publishedAt.toISOString() : null,
      deletedAt: row.deletedAt ? row.deletedAt.toISOString() : null,
    },
  }
}

/**
 * Fetches published, non-deleted blogs newest-first for public feeds.
 */
export async function fetchActiveBlogs(db: BlogPressDb, limit = 50, offset = 0): Promise<BlogDto[]> {
  const rows = await db.query.blogs.findMany({
    where: PUBLIC_BLOG_FILTER,
    orderBy: [desc(schema.blogs.publishedAt), desc(schema.blogs.postedAt)],
    limit,
    offset,
    with: BLOG_WITH_RELATIONS,
  })

  return rows.map(serializeBlog)
}

/**
 * Fetches a single non-deleted blog (draft or published) by UUID.
 * Callers must enforce draft authorization before returning non-published rows.
 */
export async function fetchActiveBlogById(db: BlogPressDb, id: string): Promise<BlogDto | null> {
  const row = await db.query.blogs.findFirst({
    where: and(eq(schema.blogs.id, id), ACTIVE_BLOG_FILTER),
    with: BLOG_WITH_RELATIONS,
  })

  return row ? serializeBlog(row) : null
}

/**
 * Fetches active posts for the dashboard workspace with Option B RBAC scoping:
 * Super Admins view all posts across authors and viewers; Authors view only their own.
 */
export async function fetchDashboardBlogs(
  db: BlogPressDb,
  params: {
    viewerRole: UserRole
    userId: string
    status?: PostStatus | 'all'
    verified?: boolean | 'all'
    source?: PostSource | 'all'
    limit?: number
    offset?: number
  },
): Promise<BlogDto[]> {
  const conditions = [ACTIVE_BLOG_FILTER]

  if (params.viewerRole !== 'super_admin') {
    conditions.push(eq(schema.blogs.authorId, params.userId))
  }

  if (params.status && params.status !== 'all') {
    conditions.push(eq(schema.blogs.status, params.status))
  }

  if (params.verified !== undefined && params.verified !== 'all') {
    conditions.push(eq(schema.blogs.isVerified, params.verified))
  }

  if (params.source && params.source !== 'all') {
    conditions.push(eq(schema.blogs.source, params.source))
  }

  const rows = await db.query.blogs.findMany({
    where: and(...conditions),
    orderBy: [desc(schema.blogs.postedAt)],
    limit: params.limit ?? 100,
    offset: params.offset ?? 0,
    with: BLOG_WITH_RELATIONS,
  })

  return rows.map(serializeBlog)
}

/**
 * Baseline PostgreSQL search across published blogs with optional exact tag filtering.
 * Isolated behind this utility so Elasticsearch can replace the query backend cleanly.
 */
export async function searchActiveBlogs(
  db: BlogPressDb,
  params: { query: string; tag?: string; limit: number; offset: number },
): Promise<BlogDto[]> {
  const conditions = [PUBLIC_BLOG_FILTER]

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
    orderBy: [desc(schema.blogs.publishedAt), desc(schema.blogs.postedAt)],
    limit: params.limit,
    offset: params.offset,
    with: BLOG_WITH_RELATIONS,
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
