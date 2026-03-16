import type { SelectedColumn } from "@/types/graph";

export function generateSQL(
  graph: {
    nodes: { id: string; data: { label: string; columns: string[] } }[];
    edges: {
      id?: string;
      source: string;
      target: string;
      data?: { fromColumn: string; toColumn: string };
    }[];
  },
  selectedColumns: SelectedColumn[]
): string {
  if (selectedColumns.length === 0) {
    const first = graph.nodes[0];
    if (!first) return "SELECT 1;";
    const tableName = first.data.label;
    return `SELECT * FROM ${quoteId(tableName)};`;
  }

  const nodeById = new Map(
    graph.nodes.map((n) => [n.id, { tableName: n.data.label, columns: n.data.columns }])
  );

  const requiredTableIds = new Set<string>();
  for (const sel of selectedColumns) {
    if (nodeById.has(sel.tableId)) requiredTableIds.add(sel.tableId);
  }

  if (requiredTableIds.size === 0) return "SELECT 1;";
  if (requiredTableIds.size === 1) {
    const onlyId = Array.from(requiredTableIds)[0];
    const tableName = nodeById.get(onlyId)!.tableName;
    const cols = selectedColumns
      .filter((s) => s.tableId === onlyId)
      .map((s) => `${quoteId(tableName)}.${quoteId(s.columnName)}`);
    return `SELECT ${cols.join(", ")}\nFROM ${quoteId(tableName)};`;
  }

  // Pick a deterministic root: the first selected column's table.
  const rootId = selectedColumns.find((s) => nodeById.has(s.tableId))!.tableId;
  const rootTableName = nodeById.get(rootId)!.tableName;

  // Build adjacency for path-finding between required tables.
  type Adj = { neighborId: string; edge: (typeof graph.edges)[number]; direction: "forward" | "backward" };
  const adj = new Map<string, Adj[]>();
  const addAdj = (from: string, entry: Adj) => {
    const list = adj.get(from) ?? [];
    list.push(entry);
    adj.set(from, list);
  };

  for (const e of graph.edges) {
    if (!nodeById.has(e.source) || !nodeById.has(e.target)) continue;
    // forward: source -> target (child FK -> parent PK)
    addAdj(e.source, { neighborId: e.target, edge: e, direction: "forward" });
    // backward: target -> source
    addAdj(e.target, { neighborId: e.source, edge: e, direction: "backward" });
  }

  const edgeKey = (a: string, b: string, fromCol: string, toCol: string) =>
    `${a}|${fromCol}|${b}|${toCol}`;

  const joinOrder: { fromId: string; toId: string; fromCol: string; toCol: string }[] = [];
  const joinedIds = new Set<string>([rootId]);
  const usedEdges = new Set<string>();

  const findPath = (startId: string, goalId: string) => {
    const prev = new Map<string, { from: string; via: Adj }>();
    const q: string[] = [startId];
    prev.set(startId, { from: startId, via: null as unknown as Adj });

    while (q.length) {
      const cur = q.shift()!;
      if (cur === goalId) break;
      for (const a of adj.get(cur) ?? []) {
        if (prev.has(a.neighborId)) continue;
        prev.set(a.neighborId, { from: cur, via: a });
        q.push(a.neighborId);
      }
    }

    if (!prev.has(goalId)) return null;
    const steps: { from: string; to: string; via: Adj }[] = [];
    let cur = goalId;
    while (cur !== startId) {
      const p = prev.get(cur)!;
      steps.push({ from: p.from, to: cur, via: p.via });
      cur = p.from;
    }
    steps.reverse();
    return steps;
  };

  // Connect each required table to the root using the shortest path.
  for (const requiredId of requiredTableIds) {
    if (requiredId === rootId) continue;
    const path = findPath(rootId, requiredId);
    if (!path) continue;

    for (const step of path) {
      const e = step.via.edge;
      const fromCol = e.data?.fromColumn ?? "id";
      const toCol = e.data?.toColumn ?? "id";

      // Edge direction in our schema edges: source(fromCol FK) -> target(toCol PK)
      // For a JOIN, we want: "source"."fromCol" = "target"."toCol"
      // When traversing backward, swap.
      let leftId: string;
      let rightId: string;
      let leftCol: string;
      let rightCol: string;
      if (step.via.direction === "forward") {
        leftId = e.source;
        rightId = e.target;
        leftCol = fromCol;
        rightCol = toCol;
      } else {
        leftId = e.source;
        rightId = e.target;
        leftCol = fromCol;
        rightCol = toCol;
        // Traversing backward means our step is target -> source, so invert.
        leftId = e.target;
        rightId = e.source;
        leftCol = toCol;
        rightCol = fromCol;
      }

      const k = edgeKey(leftId, rightId, leftCol, rightCol);
      if (!usedEdges.has(k)) {
        usedEdges.add(k);
        joinOrder.push({ fromId: leftId, toId: rightId, fromCol: leftCol, toCol: rightCol });
      }
      joinedIds.add(step.from);
      joinedIds.add(step.to);
    }
  }

  const joinClauses = joinOrder.map((j) => {
    const fromTable = nodeById.get(j.fromId)!.tableName;
    const toTable = nodeById.get(j.toId)!.tableName;
    return `JOIN ${quoteId(toTable)} ON ${quoteId(fromTable)}.${quoteId(j.fromCol)} = ${quoteId(toTable)}.${quoteId(j.toCol)}`;
  });

  const selectParts = selectedColumns.map((s) => {
    const tableName = nodeById.get(s.tableId)?.tableName ?? "t";
    return `${quoteId(tableName)}.${quoteId(s.columnName)}`;
  });

  return `SELECT ${selectParts.join(", ")}\nFROM ${quoteId(rootTableName)}\n${joinClauses.join("\n")};`;
}

function quoteId(name: string): string {
  return '"' + name.replace(/"/g, '""') + '"';
}
