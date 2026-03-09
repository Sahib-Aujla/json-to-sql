import type { Schema } from "@/types/schema";
import type { Graph, GraphEdge, GraphNode } from "@/types/graph";

const NODE_WIDTH = 180;
const NODE_HEIGHT = 40;

export function schemaToGraph(schema: Schema): Graph {
  const nodes: GraphNode[] = [];
  const edges: GraphEdge[] = [];
  const seenEdges = new Set<string>();

  schema.tables.forEach((table, i) => {
    nodes.push({
      id: table.name,
      type: "table",
      data: {
        label: table.name,
        columns: table.columns.map((c) => c.name),
      },
      position: { x: 80 + (i % 3) * (NODE_WIDTH + 60), y: 60 + Math.floor(i / 3) * (NODE_HEIGHT * 6 + 40) },
    });

    for (const rel of table.relations) {
      const edgeId = `${rel.fromTable}-${rel.fromColumn}-${rel.toTable}-${rel.toColumn}`;
      if (seenEdges.has(edgeId)) continue;
      seenEdges.add(edgeId);
      edges.push({
        id: edgeId,
        source: rel.fromTable,
        target: rel.toTable,
        type: "smoothstep",
        label: rel.fromColumn,
        data: {
          fromColumn: rel.fromColumn,
          toColumn: rel.toColumn,
          relationType: rel.type,
        },
      });
    }
  });

  return { nodes, edges };
}
