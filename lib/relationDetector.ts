import type { Schema } from "@/types/schema";

/**
 * Relations are already attached by schemaBuilder during walk.
 * This module can be used for post-processing or explicit overrides.
 * Currently schemaBuilder handles detection; we re-export schema as-is.
 */
export function applyRelationDetection(schema: Schema): Schema {
  return schema;
}
