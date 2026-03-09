export function inferSQLType(value: unknown): string {
  if (value === null) return "TEXT";
  if (typeof value === "string") return "TEXT";
  if (typeof value === "number") {
    return Number.isInteger(value) ? "INTEGER" : "REAL";
  }
  if (typeof value === "boolean") return "BOOLEAN";
  if (Array.isArray(value)) {
    const first = value[0];
    return first !== undefined ? inferSQLType(first) : "TEXT";
  }
  if (typeof value === "object") return "TEXT";
  return "TEXT";
}
