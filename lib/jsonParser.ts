import { parseJsonSafe } from "@/utils/jsonHelpers";

export type ParseResult = { parsed: unknown };

export function validateAndParseJson(input: string): ParseResult {
  const parsed = parseJsonSafe(input);
  return { parsed };
}
