import type { Graph } from "@/types/graph";
import type { SelectedColumn } from "@/types/graph";

export function generateSQL(
  graph: { nodes: { id: string; data: { label: string; columns: string[] } }[]; edges: { source: string; target: string; data?: { fromColumn: string; toColumn: string } }[] },
  selectedColumns: SelectedColumn[]
): string {
  if (selectedColumns.length === 0) {
    const first = graph.nodes[0];
    if (!first) return "SELECT 1;";
    const tableName = first.data.label;
    return `SELECT * FROM ${quoteId(tableName)};`;
  }

  const nodeMap = new Map(
    graph.nodes.map((n) => [n.id, { tableName: n.data.label, columns: n.data.columns }])
  );
  const edges = graph.edges;

  const tablesNeeded = new Set<string>();
  for (const sel of selectedColumns) {
    const node = graph.nodes.find((n) => n.id === sel.tableId);
    if (node) tablesNeeded.add(node.data.label);
  }

  if (tablesNeeded.size === 0) return "SELECT 1;";
  if (tablesNeeded.size === 1) {
    const tableName = Array.from(tablesNeeded)[0];
    const cols = selectedColumns
      .filter((s) => {
        const n = graph.nodes.find((n) => n.id === s.tableId);
        return n?.data.label === tableName;
      })
      .map((s) => `${quoteId(tableName)}.${quoteId(s.columnName)}`);
    return `SELECT ${cols.join(", ")}\nFROM ${quoteId(tableName)};`;
  }

  const rootTable = Array.from(tablesNeeded)[0];
  const joined = new Set<string>([rootTable]);
  const joinClauses: string[] = [];

  let queue = [rootTable];
  while (queue.length > 0) {
    const current = queue.shift()!;
    for (const edge of edges) {
      const srcNode = graph.nodes.find((n) => n.id === edge.source);
      const tgtNode = graph.nodes.find((n) => n.id === edge.target);
      if (!srcNode || !tgtNode) continue;
      const srcTable = srcNode.data.label;
      const tgtTable = tgtNode.data.label;
      const fromCol = edge.data?.fromColumn ?? "id";
      const toCol = edge.data?.toColumn ?? "id";

      if (srcTable === current && tablesNeeded.has(tgtTable) && !joined.has(tgtTable)) {
        joined.add(tgtTable);
        joinClauses.push(
          `JOIN ${quoteId(tgtTable)} ON ${quoteId(tgtTable)}.${quoteId(fromCol)} = ${quoteId(srcTable)}.${quoteId(toCol)}`
        );
        queue.push(tgtTable);
      } else if (tgtTable === current && tablesNeeded.has(srcTable) && !joined.has(srcTable)) {
        joined.add(srcTable);
        joinClauses.push(
          `JOIN ${quoteId(srcTable)} ON ${quoteId(srcTable)}.${quoteId(fromCol)} = ${quoteId(tgtTable)}.${quoteId(toCol)}`
        );
        queue.push(srcTable);
      }
    }
  }

  const selectParts = selectedColumns.map((s) => {
    const node = graph.nodes.find((n) => n.id === s.tableId);
    const tableName = node?.data.label ?? "t";
    return `${quoteId(tableName)}.${quoteId(s.columnName)}`;
  });

  return `SELECT ${selectParts.join(", ")}\nFROM ${quoteId(rootTable)}\n${joinClauses.join("\n")};`;
}

function quoteId(name: string): string {
  return '"' + name.replace(/"/g, '""') + '"';
}
