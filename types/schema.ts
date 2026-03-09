export type Column = {
  name: string;
  type: string;
  nullable: boolean;
};

export type Relation = {
  fromTable: string;
  fromColumn: string;
  toTable: string;
  toColumn: string;
  type: "one-to-many" | "one-to-one";
};

export type Table = {
  name: string;
  columns: Column[];
  relations: Relation[];
};

export type Schema = {
  tables: Table[];
};
