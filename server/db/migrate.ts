/**
 * Neon Serverless HTTP migration runner replacing drizzle-kit WebSocket migrations.
 * Baselines existing pre-migration databases safely before applying pending SQL files.
 */
import 'dotenv/config'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { neon } from '@neondatabase/serverless'
import { sql } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/neon-http'
import { migrate } from 'drizzle-orm/neon-http/migrator'

const MIGRATIONS_FOLDER = './server/db/migrations'

interface JournalFile {
  entries: Array<{
    idx: number
    when: number
    tag: string
  }>
}

async function runMigrations() {
  const databaseUrl = process.env.DATABASE_URL?.trim()
  if (!databaseUrl) {
    console.error('DATABASE_URL is not set. Copy .env.example to .env and add your Neon URI.')
    process.exit(1)
  }

  const client = neon(databaseUrl)
  const db = drizzle(client)

  await client`CREATE SCHEMA IF NOT EXISTS "drizzle"`
  await client`
    CREATE TABLE IF NOT EXISTS "drizzle"."__drizzle_migrations" (
      "id" SERIAL PRIMARY KEY,
      "hash" text NOT NULL,
      "created_at" bigint
    )
  `

  const existingMigrations = await client`
    SELECT id FROM "drizzle"."__drizzle_migrations" LIMIT 1
  `

  // When a database was previously initialized with `db:push`, its base tables exist
  // while `__drizzle_migrations` is empty. Baseline the 0000 migration so Drizzle
  // advances directly to 0001+ without colliding on existing tables.
  if (existingMigrations.length === 0) {
    const [tableState] = await client`
      SELECT
        to_regclass('public.users') IS NOT NULL AS has_users,
        to_regclass('public.blogs') IS NOT NULL AS has_blogs,
        EXISTS (
          SELECT 1
          FROM information_schema.columns
          WHERE table_schema = 'public'
            AND table_name = 'blogs'
            AND column_name = 'status'
        ) AS has_blog_status
    `

    if (tableState?.has_users && tableState?.has_blogs && !tableState?.has_blog_status) {
      const journalRaw = readFileSync(`${MIGRATIONS_FOLDER}/meta/_journal.json`, 'utf8')
      const journal = JSON.parse(journalRaw) as JournalFile
      const baseline = journal.entries[0]

      if (baseline) {
        const baselineSql = readFileSync(`${MIGRATIONS_FOLDER}/${baseline.tag}.sql`, 'utf8')
        const baselineHash = createHash('sha256').update(baselineSql).digest('hex')

        await db.execute(
          sql`INSERT INTO "drizzle"."__drizzle_migrations" ("hash", "created_at") VALUES (${baselineHash}, ${baseline.when})`,
        )
        console.log(`Baselined existing database at ${baseline.tag}`)
      }
    }
  }

  await migrate(db, { migrationsFolder: MIGRATIONS_FOLDER })
  console.log('Migrations applied successfully.')
}

runMigrations().catch((err) => {
  console.error('Migration failed:', err)
  process.exit(1)
})
