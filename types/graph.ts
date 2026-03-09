import type { Schema } from "./schema";

export type GraphNode = {
  id: string;
  type: "table";
  data: {
    label: string;
    columns: string[];
  };
  position: { x: number; y: number };
};

export type GraphEdge = {
  id: string;
  source: string;
  target: string;
  type?: string;
  label?: string;
  data?: {
    fromColumn: string;
    toColumn: string;
    relationType?: "one-to-many" | "one-to-one";
  };
};

export type Graph = {
  nodes: GraphNode[];
  edges: GraphEdge[];
};

export type SelectedColumn = {
  tableId: string;
  columnName: string;
};
