import 'dotenv/config'
import { defineConfig } from 'drizzle-kit'

/** Drizzle Kit configuration targeting Neon Serverless PostgreSQL. */
export default defineConfig({
  schema: './server/db/schema.ts',
  out: './server/db/migrations',
  dialect: 'postgresql',
  dbCredentials: {
    // Falls back to empty string so config imports cleanly before .env setup.
    url: process.env.DATABASE_URL ?? '',
  },
})
