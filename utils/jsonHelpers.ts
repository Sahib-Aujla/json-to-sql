const MAX_JSON_SIZE_BYTES = 1024 * 1024; // 1 MB
const MAX_DEPTH = 50;

export function parseJsonSafe(input: string): unknown {
  const size = new Blob([input]).size;
  if (size > MAX_JSON_SIZE_BYTES) {
    throw new Error(`JSON exceeds 1MB limit (${(size / 1024).toFixed(0)}KB)`);
  }
  const parsed = JSON.parse(input) as unknown;
  assertDepth(parsed, 0);
  return parsed;
}

function assertDepth(obj: unknown, depth: number): void {
  if (depth > MAX_DEPTH) {
    throw new Error("JSON nesting exceeds maximum depth (50)");
  }
  if (obj === null || typeof obj !== "object") return;
  const next = depth + 1;
  if (Array.isArray(obj)) {
    for (const item of obj) assertDepth(item, next);
  } else {
    for (const key of Object.keys(obj)) {
      assertDepth((obj as Record<string, unknown>)[key], next);
    }
  }
}

export function stringifyJson(value: unknown): string {
  return JSON.stringify(value, null, 2);
}
