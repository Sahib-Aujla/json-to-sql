# tasks.md

# Tasks: JSON → SQL + Schema + ER Builder

This document defines the implementation tasks required to build the
project.

Phases: 1. Project Setup 2. Core Types 3. JSON Parser 4. Schema Builder
5. Relationship Detection 6. DDL Generator 7. SQL Query Generator 8.
Graph Builder 9. UI Components 10. ER Diagram Export 11. API Routes 12.
UI Layout 13. Error Handling 14. Performance

------------------------------------------------------------------------

## Phase 1 --- Project Setup

Initialize Next.js with TypeScript and Tailwind.

Install dependencies:

reactflow\
zod\
html-to-image\
file-saver\
lodash\
nanoid

Create folders:

/src/app/api\
/src/components\
/src/lib\
/src/types\
/src/utils

------------------------------------------------------------------------

## Phase 2 --- Core Types

Create schema types:

Column\
Relation\
Table\
Schema

Create graph types:

GraphNode\
GraphEdge\
Graph

------------------------------------------------------------------------

## Phase 3 --- JSON Parser

Create jsonParser.ts

Responsibilities:

-   validate JSON
-   parse JSON
-   return object tree

Create recursive walker that:

-   detects primitives
-   detects objects
-   detects arrays
-   builds schema nodes

------------------------------------------------------------------------

## Phase 4 --- Schema Builder

Create schemaBuilder.ts

Responsibilities:

-   convert JSON tree into relational tables
-   generate column definitions
-   assign table names

------------------------------------------------------------------------

## Phase 5 --- Relationship Detection

Create relationDetector.ts

Detect:

-   nested object relations
-   array relations

Create foreign keys automatically.

------------------------------------------------------------------------

## Phase 6 --- DDL Generator

Create ddlGenerator.ts

Generate CREATE TABLE SQL.

Support dialects:

PostgreSQL\
MySQL\
SQLite

------------------------------------------------------------------------

## Phase 7 --- SQL Query Generator

Create sqlGenerator.ts

Input:

Graph structure

Output:

SELECT query

Steps:

-   determine root table
-   traverse edges
-   generate JOIN statements
-   assemble SELECT clause

------------------------------------------------------------------------

## Phase 8 --- Graph Builder

Use React Flow.

Implement:

GraphBuilder.tsx

Features:

-   table nodes
-   relation edges
-   draggable nodes

------------------------------------------------------------------------

## Phase 9 --- UI Components

Create components:

JSONEditor.tsx\
GraphBuilder.tsx\
SchemaPanel.tsx\
SQLOutput.tsx\
DDLOutput.tsx

------------------------------------------------------------------------

## Phase 10 --- ER Diagram Export

Use html-to-image.

Capture graph container.

Export PNG.

------------------------------------------------------------------------

## Phase 11 --- API Routes

Create:

/api/parse-json\
/api/generate-ddl\
/api/generate-sql

Validate inputs with zod.

------------------------------------------------------------------------

## Phase 12 --- UI Layout

Layout:

Top: JSON Editor

Bottom split:

Left: Graph Builder\
Right: SQL Output

Tabs:

SQL Query\
Schema (DDL)

------------------------------------------------------------------------

## Phase 13 --- Error Handling

Handle:

invalid JSON\
large payloads\
deep nesting

------------------------------------------------------------------------

## Phase 14 --- Performance

Ensure parsing completes under 200ms for typical JSON.

Limit JSON size to 1MB.
