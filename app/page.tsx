"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";
import { saveAs } from "file-saver";
import {
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  type Node,
  type Edge,
  type OnConnect,
  type OnNodesChange,
  type OnEdgesChange,
  type Connection,
} from "@xyflow/react";
import JSONEditor from "@/components/JSONEditor";
import GraphBuilder from "@/components/GraphBuilder";
import SchemaPanel from "@/components/SchemaPanel";
import SQLOutput from "@/components/SQLOutput";
import DDLOutput from "@/components/DDLOutput";
import ColumnSelector from "@/components/ColumnSelector";
import Toolbar from "@/components/Toolbar";
import { schemaToGraph } from "@/lib/graphConverter";
import type { Schema } from "@/types/schema";
import type { Graph } from "@/types/graph";
import type { SelectedColumn } from "@/types/graph";
import type { SQLDialect } from "@/lib/ddlGenerator";

const EXAMPLES: Record<string, string> = {
  "Users + Orders": JSON.stringify(
    {
      user: {
        id: 1,
        name: "Alice",
        orders: [
          { id: 100, amount: 50 },
          { id: 101, amount: 120 },
        ],
      },
    },
    null,
    2
  ),
  Ecommerce: JSON.stringify(
    {
      store: {
        id: 1,
        name: "Shop",
        products: [
          { id: 1, title: "Widget", price: 9.99 },
          { id: 2, title: "Gadget", price: 19.99 },
        ],
        orders: [{ id: 1, total: 29.98 }],
      },
    },
    null,
    2
  ),
  Blog: JSON.stringify(
    {
      blog: {
        id: 1,
        title: "My Blog",
        posts: [
          {
            id: 1,
            slug: "hello",
            body: "Hello world",
            comments: [{ id: 1, author: "Bob", text: "Nice!" }],
          },
        ],
      },
    },
    null,
    2
  ),
};

export default function Home() {
  const [jsonText, setJsonText] = useState(EXAMPLES["Users + Orders"]);
  const [schema, setSchema] = useState<Schema | null>(null);
  const [nodes, setNodes] = useState<Node[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [selectedColumns, setSelectedColumns] = useState<SelectedColumn[]>([]);
  const [activeTab, setActiveTab] = useState<"sql" | "ddl">("sql");
  const [generatedSql, setGeneratedSql] = useState("");
  const [generatedDdl, setGeneratedDdl] = useState("");
  const [dialect, setDialect] = useState<SQLDialect>("sqlite");
  const [parseError, setParseError] = useState<string | null>(null);
  const graphContainerRef = useRef<HTMLDivElement>(null);

  const handleParse = useCallback(async () => {
    setParseError(null);
    try {
      const res = await fetch("/api/parse-json", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ json: jsonText }),
      });
      const data = await res.json();
      if (!res.ok) {
        setParseError(data.error || "Parse failed");
        return;
      }
      const s = data as Schema;
      setSchema(s);
      const graph = schemaToGraph(s);
      setNodes(graph.nodes as Node[]);
      setEdges(graph.edges as Edge[]);
      setSelectedColumns([]);
      setGeneratedSql("");
      setGeneratedDdl("");
      const ddlRes = await fetch("/api/generate-ddl", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ schema: s, dialect }),
      });
      const ddlData = await ddlRes.json();
      if (ddlRes.ok) setGeneratedDdl(ddlData.sql ?? "");
    } catch (e) {
      setParseError(e instanceof Error ? e.message : "Request failed");
    }
  }, [jsonText, dialect]);

  const graphForApi: Graph = {
    nodes: nodes.map((n) => ({
      id: n.id,
      type: "table",
      data: n.data as { label: string; columns: string[] },
      position: n.position,
    })),
    edges: edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      label: typeof e.label === "string" ? e.label : undefined,
      data: e.data as { fromColumn: string; toColumn: string; relationType?: "one-to-many" | "one-to-one" },
    })),
  };

  const refreshSql = useCallback(async () => {
    const res = await fetch("/api/generate-sql", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        graph: graphForApi,
        selectedColumns,
      }),
    });
    const data = await res.json();
    if (res.ok) setGeneratedSql(data.sql ?? "");
  }, [nodes, edges, selectedColumns]);

  const refreshDdl = useCallback(async () => {
    if (!schema) return;
    const res = await fetch("/api/generate-ddl", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ schema, dialect }),
    });
    const data = await res.json();
    if (res.ok) setGeneratedDdl(data.sql ?? "");
  }, [schema, dialect]);

  useEffect(() => {
    if (nodes.length > 0 && selectedColumns.length > 0) {
      refreshSql();
    } else if (selectedColumns.length === 0) {
      setGeneratedSql("");
    }
  }, [nodes, edges, selectedColumns, refreshSql]);

  useEffect(() => {
    if (schema) refreshDdl();
  }, [dialect, schema, refreshDdl]);

  const onNodesChange: OnNodesChange = useCallback(
    (ch) => setNodes((nds) => applyNodeChanges(ch, nds)),
    []
  );
  const onEdgesChange: OnEdgesChange = useCallback(
    (ch) => setEdges((eds) => applyEdgeChanges(ch, eds)),
    []
  );
  const onConnect: OnConnect = useCallback(
    (params: Connection) =>
      setEdges((eds) => addEdge({ ...params, type: "smoothstep" }, eds)),
    []
  );

  const onColumnToggle = useCallback((tableId: string, columnName: string) => {
    setSelectedColumns((prev) => {
      const exists = prev.some(
        (s) => s.tableId === tableId && s.columnName === columnName
      );
      if (exists)
        return prev.filter(
          (s) => !(s.tableId === tableId && s.columnName === columnName)
        );
      return [...prev, { tableId, columnName }];
    });
  }, []);

  const handleExportER = useCallback(async () => {
    const el = graphContainerRef.current;
    if (!el) return;
    try {
      const dataUrl = await toPng(el, { pixelRatio: 2, backgroundColor: "#0f172a" });
      saveAs(dataUrl, "er-diagram.png");
    } catch (e) {
      console.error(e);
    }
  }, []);

  const handleCopySQL = useCallback(() => {
    const text = activeTab === "sql" ? generatedSql : generatedDdl;
    void navigator.clipboard.writeText(text || "");
  }, [activeTab, generatedSql, generatedDdl]);

  const handleDialectChange = useCallback((d: SQLDialect) => {
    setDialect(d);
  }, []);

  return (
    <div className="flex flex-col h-screen">
      <header className="px-4 py-3 border-b border-slate-700 bg-slate-900/80">
        <h1 className="text-lg font-semibold text-amber-400">
          The Simple Tool to convert JSON to SQL and ER Diagram
        </h1>
      </header>

      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex-1 grid grid-cols-1 lg:grid-cols-3 gap-3 p-3 min-h-0">
          <div className="flex flex-col min-h-0">
            <div className="text-sm font-medium text-slate-400 mb-1">
              JSON Editor
            </div>
            <div className="flex-1 min-h-[200px] flex flex-col">
              <div className="flex gap-2 mb-2">
                <span className="text-xs text-slate-500">Example:</span>
                {Object.keys(EXAMPLES).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setJsonText(EXAMPLES[key])}
                    className="text-xs px-2 py-1 rounded bg-slate-700 hover:bg-slate-600"
                  >
                    {key}
                  </button>
                ))}
              </div>
              <JSONEditor value={jsonText} onChange={setJsonText} />
            </div>
          </div>

          <div className="flex flex-col min-h-0">
            <div className="text-sm font-medium text-slate-400 mb-1">
              ER Diagram
            </div>
            <div
              ref={graphContainerRef}
              className="flex-1 min-h-[240px] rounded-lg overflow-hidden"
            >
              <GraphBuilder
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
              />
            </div>
          </div>

          <div className="flex flex-col min-h-0">
            <Toolbar
              onParse={handleParse}
              onExportER={handleExportER}
              onCopySQL={handleCopySQL}
              dialect={dialect}
              onDialectChange={handleDialectChange}
              parseError={parseError}
              hasSchema={schema !== null && schema.tables.length > 0}
            />
            <div className="flex gap-2 border-b border-slate-700 mb-2">
              <button
                type="button"
                onClick={() => setActiveTab("sql")}
                className={`px-3 py-1.5 text-sm ${
                  activeTab === "sql"
                    ? "text-amber-400 border-b-2 border-amber-400"
                    : "text-slate-500"
                }`}
              >
                SQL Query
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("ddl")}
                className={`px-3 py-1.5 text-sm ${
                  activeTab === "ddl"
                    ? "text-amber-400 border-b-2 border-amber-400"
                    : "text-slate-500"
                }`}
              >
                Schema (DDL)
              </button>
            </div>
            {activeTab === "sql" && (
              <ColumnSelector
                nodes={graphForApi.nodes}
                selectedColumns={selectedColumns}
                onToggle={onColumnToggle}
              />
            )}
            <div className="flex-1 min-h-[160px] mt-2">
              {activeTab === "sql" ? (
                <SQLOutput sql={generatedSql} />
              ) : (
                <DDLOutput ddl={generatedDdl} />
              )}
            </div>
            <div className="mt-2 border-t border-slate-700 pt-2">
              <div className="text-xs font-medium text-slate-400 mb-1">
                Inferred schema
              </div>
              <div className="max-h-32 overflow-auto">
                <SchemaPanel schema={schema} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
