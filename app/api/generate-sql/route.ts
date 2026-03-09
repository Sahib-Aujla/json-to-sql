import { NextResponse } from "next/server";
import { z } from "zod";
import { format } from "sql-formatter";
import { generateSQL } from "@/lib/sqlGenerator";
import type { Graph, SelectedColumn } from "@/types/graph";

const nodeSchema = z.object({
  id: z.string(),
  type: z.literal("table"),
  data: z.object({
    label: z.string(),
    columns: z.array(z.string()),
  }),
});

const edgeSchema = z.object({
  id: z.string(),
  source: z.string(),
  target: z.string(),
  label: z.string().optional(),
  data: z
    .object({
      fromColumn: z.string(),
      toColumn: z.string(),
      relationType: z.enum(["one-to-many", "one-to-one"]).optional(),
    })
    .optional(),
});

const bodySchema = z.object({
  graph: z.object({
    nodes: z.array(nodeSchema),
    edges: z.array(edgeSchema),
  }),
  selectedColumns: z.array(
    z.object({
      tableId: z.string(),
      columnName: z.string(),
    })
  ),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { graph, selectedColumns } = bodySchema.parse(body) as {
      graph: Graph;
      selectedColumns: SelectedColumn[];
    };
    let sql = generateSQL(graph, selectedColumns);
    try {
      sql = format(sql, { language: "sql" });
    } catch {
      // keep unformatted on error
    }
    return NextResponse.json({ sql });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request", details: err.flatten() },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "SQL generation failed" },
      { status: 400 }
    );
  }
}
