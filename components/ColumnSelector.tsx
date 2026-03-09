"use client";

import type { GraphNode } from "@/types/graph";
import type { SelectedColumn } from "@/types/graph";

type ColumnSelectorProps = {
  nodes: GraphNode[];
  selectedColumns: SelectedColumn[];
  onToggle: (tableId: string, columnName: string) => void;
};

export default function ColumnSelector({
  nodes,
  selectedColumns,
  onToggle,
}: ColumnSelectorProps) {
  const isSelected = (tableId: string, columnName: string) =>
    selectedColumns.some(
      (s) => s.tableId === tableId && s.columnName === columnName
    );

  return (
    <div className="space-y-2">
      <div className="text-xs font-medium text-slate-400 uppercase tracking-wide">
        Columns for SELECT
      </div>
      <div className="flex flex-wrap gap-2">
        {nodes.map((node) =>
          node.data.columns.map((col) => {
            const sel = isSelected(node.id, col);
            return (
              <button
                key={`${node.id}-${col}`}
                type="button"
                onClick={() => onToggle(node.id, col)}
                className={`px-2 py-1 rounded text-xs font-mono ${
                  sel
                    ? "bg-amber-600 text-slate-900"
                    : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                }`}
              >
                {node.data.label}.{col}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
