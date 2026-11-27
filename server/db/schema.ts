/**
 * Canonical Neon PostgreSQL relational schema for BlogPress.
 * Defines users, soft-deletable blogs, tags, and their join table.
 */
import { relations } from 'drizzle-orm'
import { index, pgTable, primaryKey, text, timestamp, uuid } from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),
  email: text('email').notNull().unique(),
  // SECURITY: Never project passwordHash into public API responses.
  passwordHash: text('password_hash').notNull(),
  displayName: text('display_name'),
  avatarUrl: text('avatar_url'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
})

export const blogs = pgTable(
  'blogs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    title: text('title').notNull(),
    description: text('description').default('').notNull(),
    content: text('content').notNull(),
    imageUrl: text('image_url').default('').notNull(),
    authorId: uuid('author_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    postedAt: timestamp('posted_at', { withTimezone: true }).defaultNow().notNull(),
    editedAt: timestamp('edited_at', { withTimezone: true }).defaultNow().notNull(),
    // Soft-delete marker: active public feeds and search queries must require
    // deletedAt IS NULL so archived articles never leak to readers.
    deletedAt: timestamp('deleted_at', { withTimezone: true }),
  },
  (table) => [
    index('blogs_active_posted_idx').on(table.deletedAt, table.postedAt),
    index('blogs_author_idx').on(table.authorId),
  ],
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
  blogs: many(blogs),
}))

export const blogsRelations = relations(blogs, ({ one, many }) => ({
  author: one(users, {
    fields: [blogs.authorId],
    references: [users.id],
  }),
  blogTags: many(blogTags),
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
