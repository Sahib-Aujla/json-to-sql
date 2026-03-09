"use client";

import type { SQLDialect } from "@/lib/ddlGenerator";

type ToolbarProps = {
  onParse: () => void;
  onExportER: () => void;
  onCopySQL: () => void;
  dialect: SQLDialect;
  onDialectChange: (d: SQLDialect) => void;
  parseError: string | null;
  hasSchema: boolean;
};

export default function Toolbar({
  onParse,
  onExportER,
  onCopySQL,
  dialect,
  onDialectChange,
  parseError,
  hasSchema,
}: ToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 py-2 border-b border-slate-700">
      <button
        type="button"
        onClick={onParse}
        className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-slate-900 font-medium text-sm"
      >
        Parse JSON
      </button>
      <label className="flex items-center gap-2 text-sm text-slate-400">
        DDL dialect:
        <select
          value={dialect}
          onChange={(e) => onDialectChange(e.target.value as SQLDialect)}
          className="rounded bg-slate-800 border border-slate-600 text-slate-200 px-2 py-1"
        >
          <option value="sqlite">SQLite</option>
          <option value="postgres">PostgreSQL</option>
          <option value="mysql">MySQL</option>
        </select>
      </label>
      <button
        type="button"
        onClick={onExportER}
        disabled={!hasSchema}
        className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
      >
        Export ER (PNG)
      </button>
      <button
        type="button"
        onClick={onCopySQL}
        className="px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-sm"
      >
        Copy SQL
      </button>
      {parseError && (
        <span className="text-red-400 text-sm">{parseError}</span>
      )}
    </div>
  );
}
