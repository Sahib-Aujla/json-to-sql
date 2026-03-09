import { NextResponse } from "next/server";
import { z } from "zod";
import { validateAndParseJson } from "@/lib/jsonParser";
import { buildSchema } from "@/lib/schemaBuilder";
import { applyRelationDetection } from "@/lib/relationDetector";

const MAX_BODY = 1024 * 1024; // 1MB

const bodySchema = z.object({
  json: z.string().max(MAX_BODY),
});

export async function POST(request: Request) {
  try {
    const raw = await request.text();
    if (raw.length > MAX_BODY) {
      return NextResponse.json(
        { error: "Payload exceeds 1MB limit" },
        { status: 400 }
      );
    }
    let body: unknown;
    try {
      body = raw ? JSON.parse(raw) : {};
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON body" },
        { status: 400 }
      );
    }
    const validated = bodySchema.parse(body);
    const { parsed } = validateAndParseJson(validated.json);
    const schema = buildSchema(parsed);
    const final = applyRelationDetection(schema);
    return NextResponse.json(final);
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Invalid request", details: err.flatten() },
        { status: 400 }
      );
    }
    if (err instanceof SyntaxError) {
      return NextResponse.json(
        { error: "Invalid JSON", message: err.message },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Parse failed" },
      { status: 400 }
    );
  }
}
