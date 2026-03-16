# JSON → SQL + Schema + ER Builder

A **stateless**, browser-first developer tool that converts JSON into:

- **Relational schema** (tables + foreign key relationships)
- **DDL** (`CREATE TABLE ...`) for SQLite / PostgreSQL / MySQL
- **SQL SELECT** queries with JOINs (including intermediate joins)
- **ER diagram** you can visually edit and export as PNG

No accounts, no database connections, and **no persistence**: everything lives only in browser memory and request payloads.

## Target users

- **Backend / full-stack developers** who receive JSON samples and need a quick relational model
- **Data engineers / analysts** prototyping table layouts and joins
- **API designers** validating nested payloads and expected relationships
- **Students** learning how JSON maps to relational structures

## Architecture (stateless + deterministic)

### High-level flow

Browser (Next.js UI) → API Route (serverless) → JSON → Schema Engine → Graph → SQL/DDL

### Stateless rules

- **No persistence anywhere**: no DB, no sessions, no file storage, no user accounts
- Server only performs deterministic transformations:
  - parse/validate JSON
  - infer tables/columns/relations
  - generate DDL and SQL

### Core data model

The app uses a single schema model across parsing, visualization, and generators:

- `types/schema.ts`: `Schema`, `Table`, `Column`, `Relation`
- `types/graph.ts`: `Graph`, `GraphNode`, `GraphEdge`, `SelectedColumn`

## Code structure

### UI (client)

- `app/page.tsx`: three-column layout (JSON editor / ER diagram / SQL + DDL)
- `components/JSONEditor.tsx`: Monaco JSON editor
- `components/GraphBuilder.tsx`: React Flow ER diagram (nodes + edges + connect handles)
- `components/ColumnSelector.tsx`: select columns for generated SELECT
- `components/SQLOutput.tsx` / `components/DDLOutput.tsx`: Monaco SQL viewers
- `components/Toolbar.tsx`: parse, dialect selection, export ER, copy output

### Schema engine (server + shared)

- `utils/jsonHelpers.ts`: safe JSON parsing limits (1MB), depth guard
- `lib/typeInference.ts`: JSON primitive → SQL type mapping
- `lib/schemaBuilder.ts`: JSON → tables/columns and inferred relations
- `lib/relationDetector.ts`: relation post-processing hook (currently pass-through)
- `lib/graphConverter.ts`: schema → React Flow nodes/edges
- `lib/ddlGenerator.ts`: schema → DDL (SQLite/Postgres/MySQL)
- `lib/sqlGenerator.ts`: graph + selected columns → SELECT + JOINs (path-finding across relations)

### API routes (serverless)

All endpoints are stateless and validated with `zod`.

- `POST /api/parse-json`
  - **Input**: `{ json: string }`
  - **Output**: `Schema`
- `POST /api/generate-ddl`
  - **Input**: `{ schema: Schema, dialect: "sqlite" | "postgres" | "mysql" }`
  - **Output**: `{ sql: string }`
- `POST /api/generate-sql`
  - **Input**: `{ graph: Graph, selectedColumns: SelectedColumn[] }`
  - **Output**: `{ sql: string }`

Generated SQL is formatted with `sql-formatter` in the API layer.

## Relationship inference rules

Schema inference follows predictable rules:

- **object** → table
- **array of objects** → child table (**one-to-many**)
- **nested object** → child table (**one-to-one**)
- **primitive** → column
- Foreign keys are added to the **child** table (e.g. `orders.user_id → users.id`)

## Limits

- **Max JSON size**: ~1MB
- **Max nesting depth**: 50

These guardrails help avoid browser/serverless timeouts on very large payloads.

## Development

### Install

```bash
npm install
```

### Run locally

```bash
npm run dev
```

### Production build

```bash
npm run build
```

## Deployment

Designed for **Vercel** (Next.js App Router + serverless API routes).

