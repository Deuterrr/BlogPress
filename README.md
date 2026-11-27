# BlogPress

**BlogPress** is a full-stack **Nuxt** blogging platform built around a fast, extensible search engine architecture — combining content publishing and discovery with **full-text search**, **Elasticsearch** indexing, relevance ranking, and more.

> **Migration Status**: BlogPress is actively migrating to a unified **Nuxt fullstack core** (Vue 3, TypeScript, and Nitro server routes). The repository currently retains the earlier `client/` (React + Vite) and `server-flask/` (Python + Flask) directories as reference while features are ported into Nuxt.

## Vision & Search Capabilities

BlogPress is designed to evolve from a standard CRUD blogging application into a search-first publishing platform. Core and planned search engine features include:

- **Full-Text Search**: Tokenized, stemmed, and case-insensitive search across blog titles, descriptions, body content, and tags.
- **Elasticsearch Integration**: Dedicated search index synchronized with primary document storage for low-latency, scalable queries.
- **Relevance & Field Boosting**: Weighted scoring that prioritizes title and tag matches over body content, alongside recency decay.
- **Fuzzy Matching & Autocomplete**: Typo-tolerant queries and typeahead suggestions for smoother content discovery.
- **Faceted Filtering & Highlighting**: Filter results by tags, author, or date ranges with matched snippet highlighting.
- **Extensible Search Architecture**: Clean separation between primary persistence and search indexing in Nitro server utilities to support future capabilities such as synonym expansion, phrase matching, and hybrid/semantic search.

## Tech Stack

| Layer | Technologies |
|---|---|
| **Fullstack Core (Target / Migration)** | Nuxt, Vue 3 (Composition API), TypeScript, Nitro Server Engine, Tailwind CSS |
| **Search Engine** | Full-Text Search, Elasticsearch, Query DSL, Index Synchronization Pipeline |
| **Data & Media** | MongoDB (primary store), Cloudinary (image uploads), JWT / Session Auth |
| **Legacy Prototype (Being Migrated)** | `client/` (React 19 + Vite + Tailwind CSS v4), `server-flask/` (Python + Flask + PyMongo) |

## Target Nuxt Fullstack Architecture

As the migration progresses, BlogPress consolidates frontend pages and backend API/search handlers into a single Nuxt fullstack codebase:

```text
BlogPress/
├── app/ (or root Nuxt dirs) # Vue 3 pages, layouts, components, and composables
│   ├── components/          # Reusable UI components (Navbar, Footer, SearchBar, BlogCard)
│   ├── composables/         # Shared reactive state and search/API composables
│   ├── layouts/             # Application shells
│   └── pages/               # File-based SSR/hybrid routes (Home, Blogs, Search, Auth, Create)
├── server/                  # Nitro fullstack backend
│   ├── api/                 # REST & search endpoints (/api/blogs, /api/search, /api/auth, /api/tags)
│   ├── middleware/          # Auth and request-guard middleware
│   └── utils/               # Elasticsearch client, Query DSL builders, DB helpers, index sync
├── shared/                  # Shared TypeScript types, validation schemas, and constants
├── nuxt.config.ts           # Nuxt, Nitro, runtimeConfig, and module configuration
├── LICENSE                  # MIT License
└── README.md
```

### Legacy Directories (Pre-Migration Reference)

Until the Nuxt migration is complete, the original split prototype remains in the repository:

- `client/` — React + Vite frontend (`npm run dev`, `npm run lint`, `npm run build`)
- `server-flask/` — Flask + MongoDB API (`python app.py`) with baseline routes:
  - Auth & Profile: `POST /api/register`, `POST /api/login`, `GET /api/profile`
  - Blogs: `GET/POST /api/blogs`, `GET/PUT/DELETE /api/blogs/<blog_id>` (soft delete)
  - Search: `GET /api/search?query=<term>` *(regex baseline being replaced with full-text search & Elasticsearch)*
  - Tags & Media: `GET /api/tags`, `POST /api/upload-image`

## Getting Started

### Prerequisites

- **Node.js** (v20+ LTS recommended) and **npm** / **pnpm**
- **MongoDB** instance (local or Atlas)
- **Elasticsearch** instance (local Docker or managed cluster for full-text search)
- **Cloudinary** credentials (for image uploads)

### Nuxt Fullstack Commands (Once Scaffolded)

```bash
npm install
npm run dev          # Start Nuxt fullstack dev server (UI + Nitro API)
npx nuxi typecheck   # Run TypeScript type checking
npm run lint         # Run ESLint
npm run build        # Build production SSR/Nitro bundle
```

### Running the Legacy Prototype (During Migration)

**Backend (`server-flask/`):**
```bash
cd server-flask
python -m venv venv
.\venv\Scripts\Activate.ps1   # PowerShell (macOS/Linux: source venv/bin/activate)
pip install -r requirements.txt
python app.py
```

**Frontend (`client/`):**
```bash
cd client
npm install
npm run dev
```

## License

This project is licensed under the MIT License — see [LICENSE](./LICENSE) for details.
