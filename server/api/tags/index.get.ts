/** Lists available blog tags alphabetically from Neon PostgreSQL. */
import { asc } from 'drizzle-orm'
import { getDb, isDatabaseConfigured, schema } from '../../db'
import type { TagDto } from '~~/shared/types/blog'

export default defineEventHandler(async (): Promise<TagDto[]> => {
  if (!isDatabaseConfigured()) {
    return []
  }

  const db = getDb()
  return db
    .select({
      id: schema.tags.id,
      name: schema.tags.name,
      slug: schema.tags.slug,
    })
    .from(schema.tags)
    .orderBy(asc(schema.tags.name))
})
