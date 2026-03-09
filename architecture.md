# architecture.md

# Architecture: JSON → SQL + Schema + ER Builder

System transforms JSON into relational database artifacts.

Pipeline:

JSON ↓ Schema Inference ↓ Relational Schema ↓ Visual Graph ↓ SQL
Generation

------------------------------------------------------------------------

## Architectural Principles

Stateless design\
Deterministic transformations\
Modular components\
Pure functions for transformations\
UI separated from logic

------------------------------------------------------------------------

## High Level Architecture

Client (Next.js) ↓ API Routes ↓ Parser Layer ↓ Schema Builder ↓ Relation
Detector ↓ Graph Converter ↓ SQL Generator / DDL Generator

------------------------------------------------------------------------

## Core Modules

jsonParser.ts

Responsible for:

-   validating JSON
-   parsing input
-   returning structured object

------------------------------------------------------------------------

schemaBuilder.ts

Responsible for:

-   generating relational tables
-   extracting columns

------------------------------------------------------------------------

typeInference.ts

Maps JSON types to SQL types:

string → TEXT\
number → INTEGER / FLOAT\
boolean → BOOLEAN

------------------------------------------------------------------------

relationDetector.ts

Detects relationships:

object nesting → one-to-one\
arrays → one-to-many

------------------------------------------------------------------------

graphConverter.ts

Converts schema into graph structure compatible with React Flow.

Outputs:

nodes\
edges

------------------------------------------------------------------------

sqlGenerator.ts

Generates SELECT queries from graph relationships.

Steps:

-   choose root table
-   traverse edges
-   generate JOIN clauses
-   build SELECT fields

------------------------------------------------------------------------

ddlGenerator.ts

Generates CREATE TABLE SQL statements.

Supports:

PostgreSQL\
MySQL\
SQLite

------------------------------------------------------------------------

## API Layer

Endpoints:

POST /api/parse-json\
POST /api/generate-ddl\
POST /api/generate-sql

Responsibilities:

-   validate input
-   call internal modules
-   return generated result

------------------------------------------------------------------------

## Client Components

JSONEditor

Handles JSON input and validation.

GraphBuilder

Uses React Flow to visualize schema relationships.

SQLOutput

Displays generated SELECT query.

SchemaPanel

Displays inferred schema.

------------------------------------------------------------------------

## Data Flow

User enters JSON ↓ JSON Editor ↓ API parse-json ↓ jsonParser ↓
schemaBuilder ↓ relationDetector ↓ schema returned ↓ graphConverter ↓
React Flow visualization ↓ SQL generator ↓ SQL output

------------------------------------------------------------------------

## Stateless Design

The system does not persist data.

No database.\
No authentication.\
No sessions.

All state exists only during runtime.

------------------------------------------------------------------------

## Deployment

Recommended deployment:

Vercel

Compatible with serverless Next.js API routes.
