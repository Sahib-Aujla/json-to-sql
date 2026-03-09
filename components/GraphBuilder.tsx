"use client";

import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
  type Node,
  type Edge,
  type OnConnect,
  type NodeTypes,
  type OnNodesChange,
  type OnEdgesChange,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

const tableNodeStyles =
  "rounded-lg border-2 border-slate-600 bg-slate-800 px-3 py-2 shadow-lg min-w-[160px] relative";

function TableNode({ data }: { data: { label: string; columns: string[] } }) {
  return (
    <div className={tableNodeStyles}>
      <Handle type="target" position={Position.Left} className="!w-2 !h-2 !bg-slate-400 !border-slate-600" />
      <div className="font-semibold text-amber-400 border-b border-slate-600 pb-1 mb-1">
        {data.label}
      </div>
      <ul className="text-xs text-slate-300 space-y-0.5">
        {data.columns.map((col) => (
          <li key={col} className="font-mono">
            {col}
          </li>
        ))}
      </ul>
      <Handle type="source" position={Position.Right} className="!w-2 !h-2 !bg-slate-400 !border-slate-600" />
    </div>
  );
}

const nodeTypes: NodeTypes = { table: TableNode };

type GraphBuilderProps = {
  nodes: Node[];
  edges: Edge[];
  onNodesChange: OnNodesChange;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
};

export default function GraphBuilder({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
}: GraphBuilderProps) {
  return (
    <div className="h-full w-full rounded-lg border border-slate-700 bg-slate-900/50">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={{ type: "smoothstep" }}
        fitView
        className="rounded-lg"
      >
        <Background />
        <Controls style={{ color: "black" }}/>
        <MiniMap />
      </ReactFlow>
    </div>
  );
}
