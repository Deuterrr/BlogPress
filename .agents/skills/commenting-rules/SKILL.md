---
name: commenting-rules
description: >-
  Code commenting standard for BlogPress covering domain intent, vertical
  stacking over horizontal sprawl, Nuxt fullstack (Vue 3, TypeScript, Nitro
  server routes), full-text search and Elasticsearch invariants, and
  infrastructure configuration.
---

# BlogPress Code Commenting Standard

This standard defines the code documentation guidelines for **BlogPress**, spanning the **Nuxt fullstack core** (**Vue 3 / TypeScript / Tailwind CSS** frontend and **Nitro** server engine) alongside **MongoDB** and the **Full-Text Search / Elasticsearch** indexing and querying layer. *(Apply the same principles if maintaining legacy `client/` or `server-flask/` files during migration.)*

---

## 1. Universal Philosophy: "Why & Impact", Not "What & Mechanics"

1. **Document Intent, Not Syntax**:
   - Comments must answer **why** a solution exists, **what domain goal** it achieves, and **what invariants** it safeguards.
   - Never mechanically narrate what the code clearly states (e.g., avoid `// increment count by 1` above `count++`).

2. **Clarity vs. Transparency Balance**:
   - **Self-explanatory code**: Descriptive naming of variables, composables, Nitro handlers, and TypeScript types is the primary documentation. Do not add comments to self-evident code.
   - **Non-obvious or multi-step processes**: When code enforces search relevance policies, coordinates primary database and Elasticsearch writes, or handles SSR/hydration edge cases, write **1–2 clear sentences** explaining the domain objective and systemic consequence.

3. **Vertical Stacking Over Horizontal Sprawl (The "Read Downward" Rule)**:
   - **Prefer vertical stacking over right-edge scrolling**: Reading vertically downward is strictly better than scrolling horizontally to the right edge of the editor.
   - **Short notes only for inline**: Single trailing comments (`// ...` or `# ...`) are reserved solely for brief annotations (3–5 words) that remain comfortably within normal viewport margins.
   - **Complex or descriptive comments**: If a comment is long, descriptive, or conveys complex rationale, **place it on a new line (or 2–3 medium lines) directly above the target declaration**.
   - Keep each comment line to a medium width (~60–80 characters) so readers never need to scroll horizontally.

---

## 2. BlogPress Domain & Search Engine Invariants

Whenever code touches the following critical areas of BlogPress, explicitly document the invariant being enforced:

- **Search Engine & Indexing Invariants (Full-Text Search & Elasticsearch)**:
  - Document analyzer/tokenizer choices, field boost weights (`title` vs. `description` vs. `content` vs. `tags`), fuzziness thresholds, and pagination caps.
  - Document index-synchronization guarantees between primary persistence (MongoDB) and **Elasticsearch** (search index), including soft-delete removal and retry/reindex expectations.
  - Flag query input sanitization (e.g., length bounds, escaping special query syntax, or preventing ReDoS in fallback search).
  - *Example (Stacked above declaration)*:
    ```ts
    // Title and tag matches are boosted above body text so topical hits
    // outrank incidental keyword mentions in long-form blog articles.
    export const SEARCH_FIELD_BOOSTS = ['title^3', 'tags^2', 'description^1.5', 'content'] as const
    ```
- **Content Lifecycle & Soft-Delete Invariants**:
  - Document soft-delete filtering (`deletedAt: null`), UTC ISO-8601 serialization, and author-ownership guards on `PUT`/`DELETE` mutations.
  - *Example (Stacked above declaration)*:
    ```ts
    // Soft-deleted posts stay in primary storage for recovery/audit but must
    // never surface in public feeds or remain searchable in Elasticsearch.
    export const ACTIVE_BLOG_FILTER = { deletedAt: null } as const
    ```
- **Nuxt Fullstack, Auth & SSR Security Invariants**:
  - Flag `runtimeConfig` boundaries: private credentials (`mongoUri`, `elasticApiKey`, `jwtSecret`, `cloudinarySecret`) must never be exposed under `runtimeConfig.public`.
  - Document auth middleware guards, password hashing, and database projections that omit credential fields before returning JSON from Nitro routes.
  - Document SSR/hydration assumptions (e.g., why a composable uses `useAsyncData` vs. client-only `$fetch`, or why browser APIs are guarded behind `import.meta.client` / `onMounted`).

---

## 3. Structural Commenting Standards by Layer

### A. Modules, Nuxt Directories & Architectural Boundaries
- Every distinct Nitro utility module, search pipeline, or shared feature root must provide a concise top-of-file summary (1–2 sentences) explaining its architectural responsibility.
- **TypeScript (`server/utils/`, `composables/`, `shared/`)**: Use a brief top-of-file JSDoc/TSDoc comment.
  - Example: `/** Coordinates Elasticsearch full-text queries and MongoDB document hydration for BlogPress. */`

### B. Nitro Event Handlers, Composables & Public Utilities
- **Public & Exported Interfaces**:
  - Use **TSDoc / JSDoc** for exported composables, search query builders, index sync helpers, and non-trivial `defineEventHandler` endpoints.
- **Required Elements for Non-Trivial Functions**:
  - **Purpose**: High-level domain objective.
  - **Parameters / Inputs**: Document only non-obvious constraints, query syntax expectations, or valid ranges (e.g., max page size, supported sort modes).
  - **Return Values / Side Effects**: Document database writes, Elasticsearch index mutations, or external calls (e.g., Cloudinary uploads).
  - **Errors**: Document HTTP error codes thrown via `createError(...)` or recoverable fallbacks (e.g., Elasticsearch timeout handling).
- **Boilerplate (Comment-Free Policy)**:
  - Trivial type aliases, thin Nitro wrappers delegating directly to a well-named service, and simple prop pass-throughs **do not need doc comments**.

### C. Data Models, TypeScript Interfaces & Search Mappings
- **Interface / Mapping Declarations**: Keep top-level comments minimal, describing the entity or index role in 1 concise phrase.
- **Selective Field Placement (Strict Vertical Preference)**:
  - **Obvious fields remain comment-free**: Do not comment fields like `id`, `title`, `email`, `tags`, `createdAt`, `updatedAt`.
  - **Complex or descriptive field comments (New Line, Stacked Vertically)**:
    - When a field governs soft-delete visibility, Elasticsearch analysis, or cross-store consistency, place **medium-length comment lines directly above the field**.
    - Never trail long descriptions past the right edge.
    - *Example (Stacked Above)*:
      ```ts
      export const BLOG_INDEX_MAPPING = {
        properties: {
          // Uses edge_ngram at index time for instant search-as-you-type
          // while keeping the standard analyzer for exact relevance scoring.
          title: {
            type: 'text',
            analyzer: 'blog_autocomplete',
            search_analyzer: 'standard',
          },
          // Keyword mapping preserves multi-word tags like "full-text-search"
          // for exact faceted filtering without tokenization.
          tags: { type: 'keyword' },
          publishedAt: { type: 'date' }, // UTC ISO-8601
        },
      } as const
      ```
  - **Trivial Field Annotations (Inline Trailing, 3–5 Words Max)**:
    - Trailing inline comments on the same line are reserved *strictly* for ultra-short notes:
      - `const MAX_SEARCH_LIMIT = 50 // Caps single-page ES fetch`
      - `const DEBOUNCE_MS = 250 // Typing pause before query`

### D. Vue / Nuxt Components & Composables (`components/`, `pages/`, `composables/`)
- **Component Purpose**: 1 brief comment above `<script setup lang="ts">` or top of script explaining the screen, layout container, or reusable component role when non-obvious.
- **Accessibility & UX Quirks**: Document non-standard keyboard navigation (e.g., arrow-key selection in autocomplete suggestions), `aria-*` attributes, or focus management.
- **Styling / Layout Workarounds (Stacked Above)**: Document Tailwind/CSS quirks, `z-index` layering decisions, or responsive breakpoint compromises on new lines above the rule or template block.
- **Reactivity, Watchers & SSR Lifecycle**: Document trigger conditions, debounce timing, `watch` / `watchEffect` dependencies, SSR key stability (`useAsyncData` keys), and stale-request cancellation (`AbortController`) on medium lines above the hook.

### E. Search Algorithms, Query Builders & Indexing Pipelines
- **Scoring & Ranking Logic**: Explain ranking rationale (BM25 boost ratios, recency decay curves, `minimum_should_match` rules).
- **Sync & Lifecycle Transitions**: Note how create, update, and soft-delete events propagate from primary storage to Elasticsearch, including failure/reconciliation behavior.
- **Defensive Edge-Case Guards**: When guarding against empty queries, oversized query strings, stale out-of-order responses, or cluster timeouts, state *the exact failure prevented* on a new line above the guard.

### F. DevOps, Infrastructure & Configuration
- For `nuxt.config.ts`, `docker-compose.yml`, Elasticsearch settings, or `.env.example`:
  - Document non-default configurations, Nitro route rules (caching/ISR/SSR overrides), JVM heap limits, shard/replica counts, CORS policies, and timeouts using stacked lines above the configuration key.

---

## 4. Standardized Action Tags & Maintenance Markers

When marking technical debt, temporary workarounds, or planned search upgrades, always use standardized tags on their own line above the relevant block (`//` in TS/JS/Vue, `#` in YAML):

| Tag | Purpose | Required Format |
|---|---|---|
| `TODO:` | Planned future work or non-blocking improvement | `// TODO(blogpress): <Action item> (ref: #123)` |
| `FIXME:` | Known defect, edge-case failure, or brittle implementation | `// FIXME(blogpress): <Specific bug description> (ref: #456)` |
| `SECURITY:` | Security consideration, sanitization boundary, or threat mitigation | `// SECURITY: <Policy enforced or sanitization warning>` |
| `PERF:` | Non-obvious performance optimization, caching, or query tuning note | `// PERF: <Optimization rationale, trade-off, or benchmark>` |
| `HACK:` | Temporary workaround for third-party bug or framework limitation | `// HACK: <Reason for workaround, upstream link, removal condition>` |

---

## 5. Strict Commenting Anti-Patterns (What NOT to Comment)

The following practices are strictly forbidden across all files in **BlogPress**:

1. ❌ **Mechanical Paraphrasing**:
   - `// check if query is empty` before `if (!query)`
   - `// update results ref` before `results.value = data`
2. ❌ **Right-Edge Horizontal Sprawl**:
   - Never write long trailing comments that force horizontal scrolling. Stack complex rationale vertically above the declaration.
3. ❌ **Commented-Out Dead Code**:
   - Never leave blocks of commented-out code in source files (including old legacy components or unused hooks). Rely on Git history for retrieval.
4. ❌ **Changelog & Historical Signatures**:
   - Never write author/date notes inside source code (e.g., `// updated by dev on 2026-05-01`). Use Git commit history.
5. ❌ **Noisy Separator Dividers**:
   - Avoid visual banner dividers like `// =======================================================` inside source files. Use clear module structure and logical whitespace.
6. ❌ **Outdated Comments**:
   - Whenever code behavior, Nitro API contracts, or Elasticsearch mappings change, updating or removing associated comments is mandatory in the same change.

---

## 6. Canonical BlogPress Examples

### Example 1: Nitro Full-Text Search Utility (`server/utils/search.ts` — TypeScript)

```ts
/** Full-text search Query DSL builder for BlogPress Elasticsearch indices. */

// Boost title and tags above body content so topical matches outrank
// incidental mentions inside long-form blog posts.
const SEARCH_FIELDS = ['title^3', 'tags^2', 'description^1.5', 'content']

export interface BlogSearchParams {
  query: string
  tags?: string[]
  limit?: number // Defaults to 20, capped at 50
}

/**
 * Builds an Elasticsearch Query DSL payload for active blog posts.
 * Excludes soft-deleted records and applies optional exact tag facets.
 */
export function buildBlogSearchQuery({ query, tags, limit = 20 }: BlogSearchParams) {
  // Soft-deleted records are filtered at query time as defense-in-depth
  // in case an async delete-sync job lags behind primary DB writes.
  const filters: Record<string, unknown>[] = [{ term: { isDeleted: false } }]

  if (tags && tags.length > 0) {
    filters.push({ terms: { tags } })
  }

  return {
    size: Math.min(limit, 50),
    query: {
      bool: {
        must: [
          {
            // AUTO fuzziness tolerates 1–2 character typos on longer terms
            // without degrading precision on short keywords.
            multi_match: {
              query,
              fields: SEARCH_FIELDS,
              fuzziness: 'AUTO',
            },
          },
        ],
        filter: filters,
      },
    },
  }
}
```

### Example 2: Nuxt / Vue 3 Search Component (`components/SearchBar.vue` — Vue + TS)

```vue
<script setup lang="ts">
/**
 * Debounced blog search input with stale-request cancellation.
 * Emits ranked search hits to the parent search results page.
 */
import type { BlogSearchHit } from '~/shared/types/blog'

const SEARCH_DEBOUNCE_MS = 250 // Wait for typing pause

const emit = defineEmits<{
  results: [hits: BlogSearchHit[]]
}>()

const query = ref('')
let debounceTimer: ReturnType<typeof setTimeout> | undefined
let activeController: AbortController | undefined

// Debounce keystrokes and abort in-flight requests so slower earlier
// responses cannot overwrite fresher search results.
watch(query, (nextQuery) => {
  clearTimeout(debounceTimer)
  activeController?.abort()

  const trimmed = nextQuery.trim()
  if (!trimmed) {
    emit('results', [])
    return
  }

  debounceTimer = setTimeout(async () => {
    activeController = new AbortController()
    try {
      const hits = await $fetch<BlogSearchHit[]>('/api/search', {
        query: { q: trimmed },
        signal: activeController.signal,
      })
      emit('results', hits)
    } catch (err) {
      if ((err as Error)?.name !== 'AbortError') {
        console.error('Search request failed:', err)
      }
    }
  }, SEARCH_DEBOUNCE_MS)
})

onBeforeUnmount(() => {
  clearTimeout(debounceTimer)
  activeController?.abort()
})
</script>

<template>
  <input
    v-model="query"
    type="search"
    aria-label="Search blog posts"
    placeholder="Search blogs..."
  >
</template>
```

### Example 3: Infrastructure / Search Engine Configuration (`docker-compose.yml` — YAML)

```yaml
# Local Elasticsearch node for BlogPress full-text search development.
services:
  elasticsearch:
    image: docker.elastic.co/elasticsearch/elasticsearch:8.15.0
    environment:
      # Single-node discovery avoids multi-node quorum waits during local dev.
      - discovery.type=single-node
      # Cap JVM heap at 512MB so local containers stay lightweight alongside
      # the Nuxt fullstack dev server.
      - ES_JAVA_OPTS=-Xms512m -Xmx512m
      # SECURITY: Disabled only for isolated local development; never deploy
      # without TLS and authentication in staging or production.
      - xpack.security.enabled=false
    ports:
      - "9200:9200"
```
