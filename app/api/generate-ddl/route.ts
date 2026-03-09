import { NextResponse } from "next/server";
import { z } from "zod";
import { format } from "sql-formatter";
import { generateDDL } from "@/lib/ddlGenerator";
import type { Schema } from "@/types/schema";

const schemaSchema: z.ZodType<Schema> = z.object({
  tables: z.array(
    z.object({
      name: z.string(),
      columns: z.array(
        z.object({
          name: z.string(),
          type: z.string(),
          nullable: z.boolean(),
        })
      ),
      relations: z.array(
        z.object({
          fromTable: z.string(),
          fromColumn: z.string(),
          toTable: z.string(),
          toColumn: z.string(),
          type: z.enum(["one-to-many", "one-to-one"]),
        })
      ),
    })
  ),
});

const bodySchema = z.object({
  schema: schemaSchema,
  dialect: z.enum(["postgres", "mysql", "sqlite"]),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { schema, dialect } = bodySchema.parse(body);
    let sql = generateDDL(schema, dialect);
    try {
      sql = format(sql, { language: dialect === "postgres" ? "postgresql" : dialect });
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
      { error: err instanceof Error ? err.message : "DDL generation failed" },
      { status: 400 }
    );
  }
}
