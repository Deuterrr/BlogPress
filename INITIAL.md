---
name: blogpress-project
description: Blueprint and engineering guidelines for BlogPress, a full-stack Nuxt 4 blogging platform backed by Neon Serverless PostgreSQL and designed around full-text search and Elasticsearch indexing. Read by both the developer and AI agents when planning, designing, implementing, or reviewing work.
---

# BlogPress

**Search-First Full-Stack Nuxt Blogging Platform**

> Publish cleanly, index reliably, and find any post in milliseconds—even as the archive grows.

## 1. Overview & Positioning

BlogPress is a **search-first, full-stack web blogging platform** built on a unified **Nuxt 4 fullstack core** (Vue 3, TypeScript, and Nitro server engine) backed by **Neon Serverless PostgreSQL** (Drizzle ORM), targeting **modern desktop and mobile browsers** with SEO-ready server-side rendering.

Having retired the legacy React + Flask/MongoDB prototype, BlogPress consolidates UI rendering, authentication, relational persistence, and server APIs into one TypeScript codebase designed to pair with a dedicated **full-text search engine (Elasticsearch)**. The governing operational constraint is **canonical data durability in Neon PostgreSQL with low-latency, relevance-ranked retrieval and zero leakage of soft-deleted content**.

### Product Principles
- **Search Relevance over Naive Filtering:** Tokenized, stemmed, field-boosted full-text retrieval replaces unindexed regex scans.
- **Unified Fullstack Core over Split Boilerplate:** One Nuxt/Nitro TypeScript codebase shares types, validation, and SSR rendering instead of duplicating contracts across separate stacks.
- **Source-of-Truth Integrity over Index Blind Trust:** Primary persistence owns canonical blog records; Elasticsearch is strictly a derived, rebuildable read/search index.
- **Graceful Degradation over Hard Outages:** Reading and publishing remain intact if the search cluster lags or restarts; search unavailability fails transparently without corrupting primary data.
- **Iterative Search Depth over Premature Complexity:** Lock in solid full-text search, boosting, fuzzy matching, and tag facets first; layer autocomplete, synonyms, and semantic/hybrid search only once core indexing is proven.

## 2. Core Operations & Shared Behavior

BlogPress coordinates four core operations through a unified Nitro server API and indexing pipeline:

| Operation | Trigger & Purpose | Key Requirements, Rules & Defaults |
|---|---|---|
| **Blog Publishing & Lifecycle** | Authenticated author creates, edits, or soft-deletes a post. | Title and content required; author ownership enforced server-side on `PUT`/`DELETE`; deletion sets `deletedAt` (soft delete) rather than destroying records. |
| **Search Index Synchronization** | Post mutation (`create`, `update`, `soft-delete`) or manual reindex job. | Primary DB write commits first; index upsert/removal executes via idempotent document IDs; full reindex can rebuild Elasticsearch from primary storage at any time. |
| **Full-Text Search & Discovery** | Reader submits keywords, typos, or tag filters from the search bar/page. | Debounced client requests with `AbortController`; bounded query length and page size (default 20, max 50); excludes soft-deleted posts at query time. |
| **Auth, Profile & Media Upload** | Reader/author registers, logs in, views profile, or attaches cover media. | Server-side password hashing and credential-stripped projections; authenticated media uploads validated for MIME/size before forwarding to object/media storage. |

### Shared State & Consistency Rules
- **Soft-Delete Visibility Invariant:** Soft-deleted posts remain in primary storage for recovery/audit but must never appear in feeds, single-post routes, or search hits.
- **Eventual Index Consistency:** Primary DB writes succeed atomically first; if Elasticsearch sync transiently fails, errors are logged for retry/reconciliation rather than rolling back valid author content.
- **Bounded Inputs & Clean Rejection:** Empty, whitespace-only, or oversized search queries short-circuit before hitting Elasticsearch; invalid document IDs return clean `400`/`404` responses.

## 3. Search Engine Semantics & Query Rules

BlogPress translates user queries and canonical blog documents into weighted Elasticsearch Query DSL payloads, separating full-text analyzed fields from exact-match filterable metadata.

### Capabilities & Expected Behavior
Analyzed text fields (`title`, `description`, `content`) power relevance scoring, while `keyword` fields (`tags`, `author`) and `date` fields (`publishedAt`) support exact faceting and sorting.

| Query / Input Scenario | Expected Behavior / Handling |
|---|---|
| Keyword matching `title` vs. `content` | Field boosts (`title^3`, `tags^2`, `description^1.5`, `content`) rank topical title/tag hits above incidental body mentions. |
| Minor typo (e.g., `elsticsearch`) | `AUTO` fuzziness tolerates 1–2 edit typos on longer terms without degrading precision on short keywords. |
| Multi-word tag filter (e.g., `full-text-search`) | Exact `keyword` term filter matches without splitting hyphens or tokenizing tag names. |
| Query matching a soft-deleted post | Excluded via mandatory query-time filter (`isDeleted: false`) as defense-in-depth if async removal lags. |
| Empty, whitespace, or >200-char query | Short-circuited or rejected with `400` at the Nitro boundary without dispatching an ES query. |

**Boundary invariant:** Primary storage is always authoritative for post existence and soft-delete state; Elasticsearch must never surface a soft-deleted record and must remain 100% reconstructible from primary storage alone.

## 4. Fullstack Runtime, Security & Interface Contract

BlogPress splits presentation and privileged data access strictly across Nuxt's client/SSR boundary:

- **Nuxt Web Surface *(Vue 3 · TypeScript · SSR/Hybrid)*:** Renders SEO-indexable blog feeds and post pages via SSR (`useAsyncData`), drives reactive debounced search with stale-request cancellation (`AbortController`), and hosts authenticated authoring views.
- **Nitro Server Engine *(server/api · server/utils · TypeScript)*:** Sole gateway to primary storage, Elasticsearch, and media uploads; owns auth guards, payload validation, Query DSL construction, and index synchronization.

### Security, Secrets & Honest Capability Boundary
- **RuntimeConfig & Auth Reality:** Database URIs, Elasticsearch API keys, auth secrets, and media credentials live exclusively in server-only `runtimeConfig` (never `runtimeConfig.public`). Password hashes are stripped at query projection time, and post mutations verify author ownership server-side.
- **Honest Capability Boundary:** Engineered as a lean, search-capable blogging platform for small-to-medium archives—not a multi-tenant SaaS CMS, distributed multi-region search cluster, or strongly consistent real-time search engine (sub-second refresh lag between primary write and search visibility is an accepted trade-off).

## 5. Architecture & Fullstack Modular Boundaries

```text
Browser / Client (Nuxt 4 Vue 3 Pages: Home, Blogs, Search, Create, Auth)
        │
        ▼
  Nitro API & Auth Guards (server/api/*, nuxt-auth-utils, Zod validation)
        │
        ▼
  Domain & Search Services (server/utils/* — Blog Service, Query DSL, Syncer)
        │                                       │
        ▼                                       ▼
  Search & Media Adapters                 Primary Persistence (server/db/*)
  ├── Elasticsearch Client (Milestone 3)  └── Neon Serverless PostgreSQL + Drizzle
  └── Cloudinary Adapter (signed upload)      (users, blogs, tags, blog_tags)
```

### Architectural Invariants
1. **Strict server-side data boundary:** Browser code never connects directly to Neon PostgreSQL, Elasticsearch, or private media upload credentials.
2. **Search engine behind adapter interfaces:** Query DSL builders, index mappings, and client calls stay isolated in `server/utils/` so Nitro routes remain decoupled from Elasticsearch SDK specifics.
3. **Rebuildable search index:** Every indexed field derives deterministically from Neon PostgreSQL; wiping and re-running the reindex pipeline must reproduce identical search behavior.
4. **Bounded queries & SSR safety:** All search routes enforce query length and pagination caps; client search cancels superseded requests; browser-only APIs stay behind `import.meta.client` / `onMounted`.
5. **Single active runtime:** Legacy `client/` (React/Vite) and `server-flask/` (Python/Flask) have been retired; all UI and backend work lives solely in the Nuxt 4 fullstack core.

## 6. Tech Stack, Scope & Decision Registry

### Confirmed Decisions

| Area | Decision | Notes |
|---|---|---|
| **Fullstack core** | **Nuxt 4 (Vue 3, TypeScript, Nitro)** | Unified SSR/CSR frontend and backend API engine; legacy `client/` and `server-flask/` retired |
| **Primary persistence** | **Neon Serverless PostgreSQL + Drizzle ORM** | Canonical relational store (`users`, `blogs`, `tags`, `blog_tags`) over `@neondatabase/serverless` HTTP driver |
| **Auth session model** | **HTTP-only encrypted cookies (`nuxt-auth-utils`)** | Server-side `scrypt` password hashing and SSR-safe encrypted sessions |
| **Search engine** | **Elasticsearch (Full-Text Search)** | Target search backend for tokenized retrieval, boosting, fuzziness, and facets (Postgres baseline active until Milestone 3) |
| **Content lifecycle** | **Soft-delete + author-owned CRUD** | Carried forward from baseline domain (`deleted_at IS NULL` filter, server-side author guards) |

### Core Stack & Neon Serverless Rationale
- **Nuxt 4 Fullstack Core**: Consolidates Vue 3 SSR/CSR pages, Tailwind CSS v4 editorial UI, shared Zod schemas, and Nitro API handlers into one TypeScript runtime, replacing the retired React + Flask split stack.
- **Neon Serverless PostgreSQL + Drizzle ORM**: Uses `@neondatabase/serverless` over HTTP (`drizzle-orm/neon-http`) with versioned `drizzle-kit` SQL migrations across normalized `users`, `blogs` (soft-delete indexed via `deleted_at`), `tags`, and `blog_tags` tables. Chosen over MongoDB Atlas for relational integrity and serverless pooling simplicity, and over Prisma to avoid heavy query-engine packaging in Nitro builds.
- **HTTP-Only Sessions (`nuxt-auth-utils`)**: Uses `NUXT_APP_SECRET`-sealed HTTP-only cookies and built-in `scrypt` hashing instead of `localStorage` JWTs for SSR-safe authentication.
- **Trade-offs**: Requires `DATABASE_URL` and `NUXT_APP_SECRET` in `.env` for live persistence and sessions; PostgreSQL `ILIKE` search acts as the v1 baseline until Elasticsearch indexing lands in Milestone 3.

### Provisional Stack Preferences
*Initial architectural preferences—not immutable commitments.*

| Component | Proposed Technology | Role |
|---|---|---|
| **Styling** | **Tailwind CSS v4 (`@tailwindcss/vite`)** | Utility-first styling preserving the existing BlogPress editorial design tokens & custom fonts |
| **Media storage** | **Cloudinary** | Featured blog image hosting and secure URL delivery via signed Nitro uploads |
| **Testing** | **Vitest + `@nuxt/test-utils`** | Unit tests for Query DSL / sync logic and Nitro API route integration tests |

### Scope Boundaries
- **Initial Scope (v1):** Nuxt fullstack scaffold, Neon Serverless schema & migrations, auth & profile, blog CRUD with soft-delete + tags + cover image upload, Elasticsearch index mapping & mutation sync, full-text search with field boosting, fuzzy matching, tag facets, pagination, and a deterministic reindex script.
- **Future Possibilities *(do not implement prematurely)*:** Edge-ngram autocomplete/typeahead, custom synonym/stemming dictionaries, snippet highlighting, hybrid/vector semantic search, comments/reactions, draft scheduling, and search analytics dashboards.

### Open Decisions *(Discuss Before Locking In)*

| Decision | Options Under Consideration | Resolution Trigger |
|---|---|---|
| **DB ↔ ES sync strategy** | Direct async write-through in Nitro vs. outbox/queue worker | Resolve during Milestone 3 |
| **Post body format** | Markdown/MDX vs. rich-text editor (TipTap) vs. plain text | Resolve during Milestone 2–3 |
| **v1.x "More" search features** | Autocomplete vs. snippet highlighting vs. synonyms vs. vector hybrid | Resolve after Milestone 3 |

> Agents must distinguish confirmed requirements from proposals and open decisions—never silently convert unresolved options into permanent commitments without explicit developer approval.

## 7. Project Structure

```text
BlogPress/
├── app/                     # Nuxt 4 Vue 3 frontend (preserved editorial UI & fonts)
│   ├── assets/              # Tailwind v4 design tokens & Helvetica/Inter fonts
│   ├── components/          # AppNavbar, AppFooter, SearchBar, HorizontalBlogsBuilder
│   ├── composables/         # SSR-safe blog composables
│   ├── layouts/             # Default editorial layout shell
│   ├── pages/               # Home, Blogs, Blog Detail, Search, About, Create, Auth, Profile
│   └── utils/               # Shared typography and layout presets
├── server/                  # Nitro fullstack backend
│   ├── api/                 # /api/health, /api/auth/*, /api/blogs/*, /api/tags, /api/search, /api/upload-image
│   ├── db/                  # Neon HTTP client, Drizzle schema, SQL migrations, seed script
│   └── utils/               # Blog query helpers, soft-delete filters, Cloudinary uploader
├── shared/                  # Shared TypeScript DTOs and Zod validation schemas
├── drizzle.config.ts        # Drizzle Kit config targeting Neon DATABASE_URL
├── nuxt.config.ts           # Nuxt 4, Tailwind v4, ESLint, and server-only runtimeConfig
├── .env.example             # Environment variable template
└── INITIAL.md               # Project blueprint and architecture decisions
```

## 8. Development Roadmap

### Milestone 1: Nuxt 4 Fullstack Foundation & Neon Serverless Setup
- [x] Retire legacy `client/` and `server-flask/` prototypes while rescuing fonts and sample seed data.
- [x] Scaffold the Nuxt 4 fullstack core (`app/`, `server/`, `shared/`, `nuxt.config.ts`) with TypeScript, ESLint, and Tailwind CSS v4.
- [x] Configure Neon Serverless PostgreSQL (`@neondatabase/serverless` + Drizzle ORM), SQL migrations, seed script, server-only `runtimeConfig`, and `/api/health`.
- [ ] Add local `docker-compose.yml` for Elasticsearch ahead of Milestone 3.

**Done when:** `npm run dev`, `npx nuxi typecheck`, `npm run lint`, and `npm run build` succeed cleanly and `/api/health` verifies Neon connectivity.

### Milestone 2: Core Blog Publishing & Auth Parity
- [x] Port user registration, login, logout, and profile endpoints with `nuxt-auth-utils` HTTP-only sessions.
- [x] Port blog CRUD (`list`, `get`, `create`, `update`, `soft-delete`), tag listing, baseline search, and signed Cloudinary cover upload into `server/api/`.
- [x] Port existing editorial UI (`Home`, `All Blogs`, `About`, `Navbar`, `Footer`), single-post reading view (`/blogs/[id]`), debounced `SearchBar`, and authoring pages into `app/`.

**Done when:** An authenticated author can publish, edit, and soft-delete a blog post with tags and a cover image end-to-end inside Nuxt against Neon PostgreSQL.

### Milestone 3: Full-Text Search & Elasticsearch Integration
- [ ] Define versioned Elasticsearch index mappings (`title`, `description`, `content`, `tags`, `isDeleted`, `publishedAt`) and a full reindex script from Neon.
- [ ] Upgrade Nitro `/api/search` to field-boosted, fuzzy Query DSL with tag faceting and pagination caps.
- [ ] Wire create/update/soft-delete mutations to Elasticsearch index sync.

**Done when:** Creating, editing, or soft-deleting a post reflects accurately in `/search` with boosted title/tag relevance, typo tolerance, tag filtering, and zero soft-deleted leaks.

### Milestone 4: Search Hardening & Automated Tests
- [ ] Add automated unit/integration tests covering Query DSL builders, soft-delete exclusion, auth ownership, and ES fallback error states.
- [ ] Verify SSR/hydration behavior, response latency under realistic sample archives, and index rebuild recovery from empty Elasticsearch state.

**Done when:** Automated verification gates pass and wiping and reindexing Elasticsearch from Neon restores full search parity.

## 9. Engineering & Agent Guardrails

### Hard Invariants & Workflow Discipline
- **No soft-delete leakage:** Every public feed, detail route, and Elasticsearch query must enforce soft-delete exclusion; never rely solely on async delete-sync.
- **Primary DB first, rebuildable index always:** Never treat Elasticsearch as the sole store of user-authored data; every search document must remain reconstructible from primary storage.
- **Zero client secret exposure:** Never place DB URIs, Elasticsearch credentials, signing secrets, or upload keys inside `runtimeConfig.public` or client composables.
- **Before & during implementation:** Inspect existing `server/utils/` and `shared/` contracts before adding abstractions, justify every new dependency, keep Elasticsearch SDK details behind adapters, and test query builders and mutation/sync transitions.
- **Review & performance hotspots (check every change):** Soft-delete drift between DB and ES · Unbounded query length or `size` pagination · Stale out-of-order client search responses · SSR/hydration mismatches (`useAsyncData` keys) · Secret leaks via `runtimeConfig.public` · Unhandled ES timeouts breaking non-search routes.
- **Decision documentation (ADRs):** Record significant architectural decisions under `docs/decisions/` as **Problem → Proposed solution → Alternatives considered → Benefits & trade-offs**, written clearly for both developers and non-specialists.

### Definition of Success
BlogPress succeeds when authors can publish and maintain articles through a single, dependable Nuxt fullstack codebase while readers discover relevant posts instantaneously through resilient, relevance-ranked full-text search that never leaks deleted content or loses canonical data. **The ultimate goal is not bolting on a search box—it is making every article in the archive effortless to publish and impossible to lose.**
