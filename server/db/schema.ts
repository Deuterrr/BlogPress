/**
 * Canonical Neon PostgreSQL relational schema for BlogPress.
 * Defines role-based users, soft-deletable blogs, tags, and guest email verifications.
 */
import { relations } from 'drizzle-orm'
import {
  type AnyPgColumn,
  boolean,
  index,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
} from 'drizzle-orm/pg-core'

export const userRoleEnum = pgEnum('user_role', ['super_admin', 'author'])
export const approvalStatusEnum = pgEnum('approval_status', ['pending', 'approved', 'rejected'])
export const authorCategoryEnum = pgEnum('author_category', ['dosen', 'organisasi', 'mahasiswa'])
export const postStatusEnum = pgEnum('post_status', ['draft', 'published'])
export const postSourceEnum = pgEnum('post_source', ['author', 'viewer'])

export const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    email: text('email').notNull().unique(),
    // SECURITY: Never project passwordHash into public API responses.
    passwordHash: text('password_hash').notNull(),
    displayName: text('display_name'),
    avatarUrl: text('avatar_url'),
    role: userRoleEnum('role').default('author').notNull(),
    // Migration-safe default keeps existing accounts active; registration routes
    // must explicitly set 'pending' until a Super Admin reviews the application.
    approvalStatus: approvalStatusEnum('approval_status').default('approved').notNull(),
    isVerified: boolean('is_verified').default(false).notNull(),
    authorCategory: authorCategoryEnum('author_category'),
    organizationName: text('organization_name'),
    applicationReason: text('application_reason'),
    reviewedBy: uuid('reviewed_by').references((): AnyPgColumn => users.id, {
      onDelete: 'set null',
    }),
    reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('users_role_approval_idx').on(table.role, table.approvalStatus)],
)

export const blogs = pgTable(
  'blogs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    title: text('title').notNull(),
    description: text('description').default('').notNull(),
    content: text('content').notNull(),
    imageUrl: text('image_url').default('').notNull(),
    // Nullable so guest viewers without accounts can submit articles for review.
    authorId: uuid('author_id').references(() => users.id, { onDelete: 'cascade' }),
    // Migration-safe default preserves visibility for existing articles; create
    // endpoints must explicitly insert 'draft' until published.
    status: postStatusEnum('status').default('published').notNull(),
    source: postSourceEnum('source').default('author').notNull(),
    // Author posts default to verified upon creation; viewer posts stay unverified
    // until the submitter confirms via email verification token.
    isVerified: boolean('is_verified').default(false).notNull(),
    verifiedAt: timestamp('verified_at', { withTimezone: true }),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    publishedBy: uuid('published_by').references(() => users.id, { onDelete: 'set null' }),
    submitterName: text('submitter_name'),
    submitterEmail: text('submitter_email'),
    submitterOrg: text('submitter_org'),
    postedAt: timestamp('posted_at', { withTimezone: true }).defaultNow().notNull(),
    editedAt: timestamp('edited_at', { withTimezone: true }).defaultNow().notNull(),
    // Soft-delete marker: active public feeds and search queries must require
    // deletedAt IS NULL so archived articles never leak to readers.
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
  },
  (table) => [
    index('blogs_active_posted_idx').on(table.deletedAt, table.postedAt),
    index('blogs_author_idx').on(table.authorId),
    index('blogs_public_feed_idx').on(table.deletedAt, table.status, table.postedAt),
    index('blogs_moderation_idx').on(table.deletedAt, table.status, table.isVerified),
  ],
)

export const postEmailVerifications = pgTable(
  'post_email_verifications',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    blogId: uuid('blog_id')
      .notNull()
      .references(() => blogs.id, { onDelete: 'cascade' }),
    email: text('email').notNull(),
    // SECURITY: Store only the SHA-256 digest of the verification token; never persist raw tokens.
    tokenHash: text('token_hash').notNull().unique(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    consumedAt: timestamp('consumed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('post_email_verifications_blog_idx').on(table.blogId)],
)

export const tags = pgTable('tags', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull().unique(),
  slug: text('slug').notNull().unique(),
})

export const blogTags = pgTable(
  'blog_tags',
  {
    blogId: uuid('blog_id')
      .notNull()
      .references(() => blogs.id, { onDelete: 'cascade' }),
    tagId: uuid('tag_id')
      .notNull()
      .references(() => tags.id, { onDelete: 'cascade' }),
  },
  (table) => [primaryKey({ columns: [table.blogId, table.tagId] })],
)

export const usersRelations = relations(users, ({ many }) => ({
  blogs: many(blogs, { relationName: 'blogAuthor' }),
  publishedBlogs: many(blogs, { relationName: 'blogPublisher' }),
}))

export const blogsRelations = relations(blogs, ({ one, many }) => ({
  author: one(users, {
    fields: [blogs.authorId],
    references: [users.id],
    relationName: 'blogAuthor',
  }),
  publisher: one(users, {
    fields: [blogs.publishedBy],
    references: [users.id],
    relationName: 'blogPublisher',
  }),
  blogTags: many(blogTags),
  emailVerifications: many(postEmailVerifications),
}))

export const postEmailVerificationsRelations = relations(postEmailVerifications, ({ one }) => ({
  blog: one(blogs, {
    fields: [postEmailVerifications.blogId],
    references: [blogs.id],
  }),
}))

export const tagsRelations = relations(tags, ({ many }) => ({
  blogTags: many(blogTags),
}))

export const blogTagsRelations = relations(blogTags, ({ one }) => ({
  blog: one(blogs, {
    fields: [blogTags.blogId],
    references: [blogs.id],
  }),
  tag: one(tags, {
    fields: [blogTags.tagId],
    references: [tags.id],
  }),
}))
