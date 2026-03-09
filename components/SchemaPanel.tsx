"use client";

import type { Schema } from "@/types/schema";

type SchemaPanelProps = {
  schema: Schema | null;
};

export default function SchemaPanel({ schema }: SchemaPanelProps) {
  if (!schema || schema.tables.length === 0) {
    return (
      <div className="p-4 text-slate-500 text-sm">
        Paste JSON and parse to see inferred schema.
      </div>
    );
  }

  return (
    <div className="p-3 space-y-3 overflow-auto">
      {schema.tables.map((table) => (
        <div
          key={table.name}
          className="rounded-lg border border-slate-600 bg-slate-800/80 p-3"
        >
          <div className="font-semibold text-amber-400 mb-2">{table.name}</div>
          <ul className="text-xs text-slate-300 space-y-1">
            {table.columns.map((c) => (
              <li key={c.name} className="font-mono">
                {c.name}: {c.type}
                {c.nullable ? " (nullable)" : ""}
              </li>
            ))}
          </ul>
          {table.relations.length > 0 && (
            <div className="mt-2 pt-2 border-t border-slate-600 text-xs text-slate-400">
              → {table.relations.map((r) => `${r.toTable}.${r.toColumn}`).join(", ")}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
