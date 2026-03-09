# Skill: JSON → SQL + Schema + ER Builder

## Overview

Build a **stateless developer tool** that converts JSON into:

1.  **Database Schema (DDL)**
2.  **SQL Queries**
3.  **Visual Relationship Graph**
4.  **ER Diagram Export**

The tool must be **browser-first**, **stateless**, and
**deterministic**.

No authentication, no database storage, and no history persistence.

Users paste JSON and instantly receive:

-   inferred tables
-   columns
-   relationships
-   SQL schema
-   SQL queries
-   visual ER diagram

This is a **developer productivity tool**.

------------------------------------------------------------------------

# Core Principles

1.  Stateless architecture
2.  Deterministic parsing
3.  No AI required for core logic
4.  All transformations must be reproducible
5.  JSON is the single source of truth
6.  Server used only for parsing and generation

------------------------------------------------------------------------

# Tech Stack

## Framework

-   Next.js (App Router)
-   TypeScript

## Styling

-   Tailwind CSS

## Visualization

-   React Flow

## Parsing

-   Custom JSON parser (TypeScript)

## Diagram Export

-   html-to-image
-   file-saver

## Utility Libraries

-   zod (schema validation)
-   lodash (optional)
-   nanoid (optional)

------------------------------------------------------------------------

# Folder Structure

/app\
/api\
/parse-json\
/generate-sql\
/generate-ddl

/components\
JSONEditor.tsx\
GraphBuilder.tsx\
SQLOutput.tsx\
DDLOutput.tsx\
SchemaPanel.tsx

/lib\
jsonParser.ts\
schemaBuilder.ts\
relationDetector.ts\
sqlGenerator.ts\
ddlGenerator.ts\
graphConverter.ts\
typeInference.ts

/types\
schema.ts\
graph.ts

/utils\
jsonHelpers.ts

------------------------------------------------------------------------

# Data Model

## Table Schema

``` ts
type Table = {
  name: string
  columns: Column[]
  relations: Relation[]
}
```

## Column

``` ts
type Column = {
  name: string
  type: string
  nullable: boolean
}
```

## Relation

``` ts
type Relation = {
  fromTable: string
  fromColumn: string
  toTable: string
  toColumn: string
  type: "one-to-many" | "one-to-one"
}
```

## Full Schema

``` ts
type Schema = {
  tables: Table[]
}
```

------------------------------------------------------------------------

# Feature 1: JSON → Schema Inference

## Goal

Convert nested JSON into relational schema.

### Object

Each object becomes a table.

### Arrays

Arrays create child tables.

### Primitive Fields

  JSON Type   SQL Type
  ----------- -----------------
  string      TEXT
  number      INTEGER / FLOAT
  boolean     BOOLEAN

### Nested Object

Nested objects create separate tables with foreign keys.

------------------------------------------------------------------------

# Feature 2: Relationship Detection

Relationships detected automatically.

Rules:

1.  Parent object creates FK
2.  Arrays create one-to-many
3.  Object nesting creates one-to-one

------------------------------------------------------------------------

# Feature 3: SQL Schema Generation

Generate **CREATE TABLE statements**.

Example:

``` sql
CREATE TABLE users (
 id INTEGER PRIMARY KEY,
 name TEXT
);

CREATE TABLE orders (
 id INTEGER PRIMARY KEY,
 user_id INTEGER,
 FOREIGN KEY (user_id) REFERENCES users(id)
);
```

Supported dialects:

-   PostgreSQL
-   MySQL
-   SQLite

------------------------------------------------------------------------

# Feature 4: SQL Query Generation

Generate SELECT queries from visual relationships.

Example:

``` sql
SELECT users.name, orders.amount
FROM users
JOIN orders ON users.id = orders.user_id
```

------------------------------------------------------------------------

# Feature 5: Visual Relationship Builder

Use **React Flow**.

Nodes represent tables. Edges represent relationships.

------------------------------------------------------------------------

# Feature 6: Graph → SQL Query

Process:

1.  Traverse graph edges
2.  Build JOIN chain
3.  Collect selected columns
4.  Generate SELECT query

------------------------------------------------------------------------

# Feature 7: ER Diagram Export

Use **html-to-image** to capture the diagram container and export PNG.

------------------------------------------------------------------------

# API Routes

## /api/parse-json

Input:

    {
     json: string
    }

Output:

    Schema

------------------------------------------------------------------------

## /api/generate-ddl

Input:

    {
     schema: Schema
     dialect: "postgres" | "mysql" | "sqlite"
    }

Output:

    SQL string

------------------------------------------------------------------------

## /api/generate-sql

Input:

    {
     graph: Graph
     selectedColumns: []
    }

Output:

    SQL query

------------------------------------------------------------------------

# UI Layout

JSON Editor on top. Graph builder on left. SQL output on right.

Tabs:

-   SQL Query
-   Schema (DDL)

------------------------------------------------------------------------

# Performance Constraints

Max JSON size:

1 MB

Parsing time target:

\<200ms

------------------------------------------------------------------------

# Error Handling

Handle:

-   invalid JSON
-   circular references
-   deeply nested objects

------------------------------------------------------------------------

# Stateless Requirement

Do NOT store:

-   JSON history
-   schemas
-   user sessions

Everything exists **only in memory**.

------------------------------------------------------------------------

# MVP Scope

Must include:

-   JSON parser
-   schema inference
-   SQL schema generation
-   visual graph
-   SQL query generation
-   ER diagram export

------------------------------------------------------------------------

# Out of Scope (V1)

-   authentication
-   saved projects
-   AI inference
-   multi-user collaboration
-   database connection

------------------------------------------------------------------------

# Goal

Create a lightweight developer tool for converting JSON structures into
relational database schemas and SQL queries.
