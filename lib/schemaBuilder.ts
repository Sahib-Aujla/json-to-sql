import type { Column, Schema, Table } from "@/types/schema";
import { inferSQLType } from "./typeInference";

function sanitizeTableName(name: string): string {
  const s = name.replace(/[^a-zA-Z0-9_]/g, "_").toLowerCase();
  return s || "table";
}

function pluralize(name: string): string {
  if (name.endsWith("s")) return name;
  if (name.endsWith("y")) return name.slice(0, -1) + "ies";
  return name + "s";
}

type TableMap = Map<string, Table>;
type Link = {
  parentTable: string;
  childTable: string;
  childKey: string;
  parentKey: string;
  relationType: "one-to-many" | "one-to-one";
};

function walk(
  obj: unknown,
  tableName: string,
  tables: TableMap,
  links: Link[],
  path: string[]
): void {
  if (obj === null || typeof obj !== "object") return;

  const name = sanitizeTableName(tableName);
  const plural = pluralize(name);
  if (!tables.has(plural)) {
    tables.set(plural, { name: plural, columns: [], relations: [] });
  }
  const table = tables.get(plural)!;

  if (Array.isArray(obj)) {
    const first = obj[0];
    if (first !== undefined && typeof first === "object" && first !== null) {
      const childName = path[path.length - 1] || "item";
      const childPlural = pluralize(sanitizeTableName(childName));
      walk(first, childName, tables, links, [...path, childName]);
      if (plural !== childPlural) {
        const parentIdKey = name.slice(0, -1) + "_id";
        links.push({
          parentTable: plural,
          childTable: childPlural,
          childKey: parentIdKey,
          parentKey: "id",
          relationType: "one-to-many",
        });
      }
    }
    return;
  }

  const record = obj as Record<string, unknown>;
  const columnSet = new Set<string>();

  for (const [key, value] of Object.entries(record)) {
    const colName = key.replace(/[^a-zA-Z0-9_]/g, "_").toLowerCase() || "key";
    if (value === null || typeof value !== "object") {
      if (!columnSet.has(colName)) {
        columnSet.add(colName);
        table.columns.push({
          name: colName,
          type: inferSQLType(value),
          nullable: value === null,
        });
      }
    } else if (Array.isArray(value)) {
      const childName = key;
      const childPlural = pluralize(sanitizeTableName(childName));
      const first = value[0];
      if (first !== undefined) {
        walk(first, childName, tables, links, [...path, key]);
      } else {
        if (!tables.has(childPlural)) {
          tables.set(childPlural, { name: childPlural, columns: [], relations: [] });
        }
      }
      const parentIdKey = name.slice(0, -1) + "_id";
      links.push({
        parentTable: plural,
        childTable: childPlural,
        childKey: parentIdKey,
        parentKey: "id",
        relationType: "one-to-many",
      });
    } else {
      const childName = key;
      const childPlural = pluralize(sanitizeTableName(childName));
      walk(value, childName, tables, links, [...path, key]);
      links.push({
        parentTable: plural,
        childTable: childPlural,
        childKey: plural.slice(0, -1) + "_id",
        parentKey: "id",
        relationType: "one-to-one",
      });
    }
  }

  if (table.columns.every((c) => c.name !== "id")) {
    table.columns.unshift({
      name: "id",
      type: "INTEGER",
      nullable: false,
    });
  }
}

export function buildSchema(parsed: unknown): Schema {
  const tables: TableMap = new Map();
  const links: Link[] = [];

  if (parsed !== null && typeof parsed === "object" && !Array.isArray(parsed)) {
    const keys = Object.keys(parsed);
    const singleKey =
      keys.length === 1 &&
      typeof (parsed as Record<string, unknown>)[keys[0]] === "object" &&
      (parsed as Record<string, unknown>)[keys[0]] !== null;
    if (singleKey) {
      walk((parsed as Record<string, unknown>)[keys[0]], keys[0], tables, links, [keys[0]]);
    } else {
      for (const key of keys) {
        const val = (parsed as Record<string, unknown>)[key];
        if (val !== null && typeof val === "object") {
          walk(val, key, tables, links, [key]);
        }
      }
    }
  }

  for (const link of links) {
    const childTable = tables.get(link.childTable);
    if (!childTable) continue;
    childTable.relations.push({
      fromTable: link.childTable,
      fromColumn: link.childKey,
      toTable: link.parentTable,
      toColumn: link.parentKey,
      type: link.relationType,
    });
    const hasCol = childTable.columns.some((c) => c.name === link.childKey);
    if (!hasCol) {
      childTable.columns.push({
        name: link.childKey,
        type: "INTEGER",
        nullable: true,
      });
    }
  }

  return {
    tables: Array.from(tables.values()),
  };
}
