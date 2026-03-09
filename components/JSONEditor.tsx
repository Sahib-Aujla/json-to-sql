"use client";

import { useCallback } from "react";
import Editor from "@monaco-editor/react";

type JSONEditorProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
};

export default function JSONEditor({
  value,
  onChange,
  placeholder = "{}",
}: JSONEditorProps) {
  const handleEditorChange = useCallback(
    (val: string | undefined) => {
      onChange(val ?? "");
    },
    [onChange]
  );

  return (
    <div className="h-full min-h-[200px] rounded-lg overflow-hidden border border-slate-700 bg-slate-900">
      <Editor
        height="100%"
        defaultLanguage="json"
        value={value || placeholder}
        onChange={handleEditorChange}
        theme="vs-dark"
        options={{
          minimap: { enabled: false },
          fontSize: 13,
          lineNumbers: "on",
          scrollBeyondLastLine: false,
          wordWrap: "on",
        }}
      />
    </div>
  );
}
