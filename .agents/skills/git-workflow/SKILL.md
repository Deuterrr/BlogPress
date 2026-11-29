---
name: git-workflow
description: >-
  Git workflow standard for BlogPress (Nuxt fullstack core + full-text search):
  autonomous agent constraints (strictly no unauthorized branch creation or
  commits), local directory exclusion boundaries, verification gates, and
  conditional completion deliverables (suggested branch, compact commit
  message, compact PR) only when project source code is modified.
---

# BlogPress Git Workflow & Agent Handoff Deliverables

This skill defines the Git operational boundaries, local directory exclusion rules, verification gates, and standardized completion deliverables for all coding agents operating in the **BlogPress** repository (migrating to the **Nuxt fullstack core** with full-text search & Elasticsearch).

---

## 1. Autonomous Boundaries (STRICT)

1. **NO Automated Branch Creation**:
   - The agent must **NEVER** run `git branch`, `git checkout -b`, `git switch -c`, or create new branches. Branch creation is strictly reserved for the human developer.
2. **NO Automated Commits or Pushes**:
   - The agent must **NEVER** execute `git commit` or `git push`.
3. **Suggested Actions Only**:
   - The agent prepares the changes, runs verification gates, and suggests explicit `git add` paths, branch names, commit messages, and PR descriptions for the developer to execute manually.

---

## 2. Local-Only Directories (Remote Exclusion Boundary)

The following directories are local-only assets and are **NOT welcome to remote (for now)**:
- **`.agents/` and `.agent/`**
- **`.skills/`**
- **`legacy_docs/`** (if present locally)

### Rules:
- **NEVER** stage (`git add`), commit, or push any files or modifications within these directories.
- When advising or providing git staging commands to the user, **ALWAYS** specify explicit file paths (e.g., `git add server/api/search.get.ts`, `git add app/components/SearchBar.vue`, `git add nuxt.config.ts`, or `git add README.md`).
- **NEVER** use blanket staging commands like `git add .` or `git add -A` which would accidentally capture local-only files.

---

## 3. Final Deliverable Format (Conditional)

### Applicability Guard (When to Omit Git Deliverables)
Git deliverables (Suggested Branch Name, Suggested Commit Message, and Suggested PR Message) must **ONLY** be provided when the task creates or modifies **actual project source code or repository documentation** intended for version control / remote repository (e.g., `app/`, `pages/`, `components/`, `composables/`, `server/`, `shared/`, `nuxt.config.ts`, `package.json`, `README.md`, `docker-compose.yml`, search mappings/configs, tests, or legacy `client/` / `server-flask/` files during migration).

**DO NOT provide git deliverables (Branch, Commit, or PR message) for:**
- Changes confined to local-only directories (`.agents/`, `.agent/`, `.skills/`, `legacy_docs/`).
- Changes to agent guideline files (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`).
- Q&A, general asking, code explanations, or architectural discussions.
- Reporting, investigations, audits, or planning sessions without repository file modifications.

When any of the above conditions apply, respond directly and conclude without appending git deliverables.

---

### Format (When Modifying Project Files)

When project files intended for version control have been modified, conclude the response with the following standardized deliverables:

### A. Suggested Branch Name
Provide a clean, kebab-case branch name adhering to project naming standards (`feat/`, `fix/`, `refactor/`, `docs/`, `chore/`):
```text
Suggested Branch: <type>/<short-descriptive-kebab-slug>
```

### B. Suggested Commit Message
Provide a commit message conforming strictly to the repository's commit convention:
- **Compact Header (GitHub Preview Safe)**:
  - Keep the subject/header line **≤ 50 characters** (target—fits GitHub's repo file list and PR previews cleanly) and **strictly ≤ 72 characters** (hard cap—GitHub truncates headers with `...` beyond 72 chars).
  - Single line only, with **no trailing period** (`.`).
  - Lead with the core action and outcome; drop filler words, redundant file paths, or secondary implementation details—push full context, rationale, and specifics into the commit body.
- **Prefixed (`fix:`, `docs:`, `ci:`, `chore:`)**:
  - Strictly reserved for these categories: `fix:`, `docs:`, `ci:`, `chore:`.
  - Format: `<prefix>: <concise description in lowercase>` (e.g., `fix: exclude soft-deleted posts from search`, `docs: align README with Nuxt fullstack core`).
- **Sentence style for everything else**:
  - For features, Nuxt migration work, refactoring, search engine additions, and performance optimizations, write a capitalized imperative sentence (≤ 50 chars target):
    - `Scaffold Nuxt fullstack core architecture`
    - `Migrate blog CRUD routes to Nitro API`
    - `Add Elasticsearch indexing for blog posts`
    - `Add full-text search endpoint with tag facets`
    - `Debounce Nuxt search composable with abort`
    - `Sync blog mutations to Elasticsearch index`
- **Body**:
  - Separate from the header with a blank line.
  - Include high-signal bullet points detailing architectural/domain changes, invariants enforced, and verification/tests added or updated:
```text
<Compact subject line (target ≤ 50 chars, hard max 72 chars, no trailing period)>

- <Key architectural or domain change description>
- <Invariant enforced or bug prevented>
- <Tests or verification added/updated>
```

### C. Suggested Pull Request (PR) Message
Provide a compact, high-signal PR description structured with exactly these three sections:

```markdown
### Summary
<1–2 sentences explaining the high-level intent, architectural purpose, and context of this change.>

### Key Changes
- **<Component/Domain>**: <Concise explanation of the modification, invariant guard, or refactor.>
- **<Component/Domain>**: <Concise explanation of the modification, invariant guard, or refactor.>

### Verification
- <Exact command run, e.g., `npx nuxi typecheck && npm run lint && npm run build`> — <Result status, e.g., zero type/lint errors, production build succeeded.>
```

---

## 4. Verification & Quality Gates

Before presenting the final deliverables, verify all changes using the appropriate BlogPress verification commands for the layers touched:

- **Nuxt Fullstack Core (Primary)**:
  - **Typecheck**: `npx nuxi typecheck` (or `npm run typecheck`) — Verifies Vue SFCs, composables, and Nitro server route types.
  - **Lint**: `npm run lint` — Runs ESLint (`@nuxt/eslint`) across `app/`, `server/`, and `shared/`.
  - **Production Build**: `npm run build` (`nuxt build`) — Verifies both client bundle and Nitro server output compile cleanly.
  - **Tests**: `npm test` (Vitest / `@nuxt/test-utils`) — Runs unit and Nitro route tests once configured.
- **Search & Integration Verification**:
  - When modifying full-text search, Elasticsearch mappings, or index sync pipelines, verify query relevance, tag faceting, soft-delete exclusion, and cluster health against local test instances before handoff.
- **Legacy Prototype (Only if touched during migration)**:
  - `cd client && npm run lint && npm run build`
  - `python -m py_compile server-flask/app.py`
