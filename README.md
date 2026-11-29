# ✒️ BlogPress

**BlogPress** is a full-stack **Nuxt 4** blogging platform backed by **Neon Serverless PostgreSQL** and designed around an extensible search engine architecture — combining editorial content publishing with full-text search, relevance ranking, and future Elasticsearch indexing.

---

### Out of The Box

| Layer | Technologies |
|---|---|
| **Fullstack Core** | Nuxt 4, Vue 3 (Composition API), TypeScript, Nitro Server Engine, Tailwind CSS v4 |
| **Primary Persistence** | Neon Serverless PostgreSQL (`@neondatabase/serverless`), Drizzle ORM, Drizzle Kit |
| **Authentication & Validation** | `nuxt-auth-utils` (HTTP-only encrypted sessions + `scrypt`), Zod |
| **Media & Search** | Cloudinary (signed image uploads), PostgreSQL baseline search (adapter-ready for Elasticsearch) |

```text
BlogPress/
├── app/                 # Nuxt frontend
│   ├── assets/          # CSS tokens & fonts
│   ├── components/      # UI components
│   ├── composables/     # Data composables
│   ├── layouts/         # Page layouts
│   ├── pages/           # File-based routes
│   └── utils/           # Style presets
├── server/              # Nitro backend
│   ├── api/             # REST & auth routes
│   ├── db/              # Neon client, schema, seeds
│   └── utils/           # DB & media helpers
├── shared/              # Shared types & Zod schemas
├── drizzle.config.ts    # Drizzle Kit config
├── nuxt.config.ts       # Nuxt & runtimeConfig
└── .env.example         # Env template
```

---

### Getting Started

#### Prerequisites

- **Node.js** (v22 LTS recommended) and **npm**
- **Neon Serverless PostgreSQL** database (`DATABASE_URL`)
- Optional **Cloudinary** credentials (for cover image uploads)

#### 1. Install & Configure Environment

```bash
npm install
cp .env.example .env
```

Fill in `.env` with your Neon connection string and a 32+ character session secret:

```env
DATABASE_URL="postgresql://user:password@ep-xxx.region.aws.neon.tech/neondb?sslmode=require"
NUXT_APP_SECRET="your-at-least-32-character-random-secret"
```

#### 2. Push Schema / Run Migrations & Seed Neon

```bash
npm run db:push      # Push schema to Neon
npm run db:seed      # Seed tags & sample posts
```

#### 3. Run & Verify

```bash
npm run dev          # Start dev server
npx nuxi typecheck   # Type check
npm run lint         # Lint codebase
npm run build        # Production build
```

Verify Neon connectivity at `GET /api/health`.

---

### License

This project is licensed under the MIT License — see [LICENSE](./LICENSE) for details.
