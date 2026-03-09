import type { Schema } from "@/types/schema";

export type SQLDialect = "postgres" | "mysql" | "sqlite";

function quoteIdentifier(name: string, dialect: SQLDialect): string {
  if (dialect === "mysql") return "`" + name + "`";
  if (dialect === "postgres") return '"' + name.replace(/"/g, '""') + '"';
  return '"' + name.replace(/"/g, '""') + '"';
}

export function generateDDL(schema: Schema, dialect: SQLDialect): string {
  const lines: string[] = [];

  for (const table of schema.tables) {
    const q = (n: string) => quoteIdentifier(n, dialect);
    const colDefs = table.columns.map((c) => {
      let def = `${q(c.name)} ${c.type}`;
      if (c.name === "id") {
        if (dialect === "sqlite") def += " PRIMARY KEY AUTOINCREMENT";
        else if (dialect === "mysql") def += " PRIMARY KEY AUTO_INCREMENT";
        else def += " PRIMARY KEY";
      }
      if (c.nullable && c.name !== "id") def += dialect === "postgres" ? " NULL" : "";
      return def;
    });

    for (const rel of table.relations) {
      const hasFk = table.columns.some((c) => c.name === rel.fromColumn);
      if (hasFk) {
        colDefs.push(
          `FOREIGN KEY (${q(rel.fromColumn)}) REFERENCES ${q(rel.toTable)}(${q(rel.toColumn)})`
        );
      }
    }

    lines.push(`CREATE TABLE ${q(table.name)} (`);
    lines.push("  " + colDefs.join(",\n  "));
    lines.push(");");
    lines.push("");
  }

  return lines.join("\n").trim();
}
