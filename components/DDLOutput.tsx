"use client";

import Editor from "@monaco-editor/react";

type DDLOutputProps = {
  ddl: string;
  readOnly?: boolean;
};

export default function DDLOutput({ ddl, readOnly = true }: DDLOutputProps) {
  return (
    <div className="h-full min-h-[120px] rounded-lg overflow-hidden border border-slate-700 bg-slate-900">
      <Editor
        height="100%"
        defaultLanguage="sql"
        value={ddl || "-- Generated DDL"}
        theme="vs-dark"
        options={{
          minimap: { enabled: false },
          readOnly,
          fontSize: 13,
          lineNumbers: "on",
          scrollBeyondLastLine: false,
          wordWrap: "on",
        }}
      />
    </div>
  );
}
