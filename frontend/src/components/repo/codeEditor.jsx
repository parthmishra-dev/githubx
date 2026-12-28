import React from "react";

import Editor from "@monaco-editor/react";

const CodeEditor = ({
  language = "javascript",
  value,
  onChange,
}) => {

  return (

    <div
      style={{
        height: "500px",
        borderRadius: "16px",
        overflow: "hidden",
        border:
          "1px solid rgba(255,255,255,0.08)",
      }}
    >

      <Editor
        height="100%"
        language={language}
        theme="vs-dark"
        value={value}
        onChange={onChange}
        options={{
          fontSize: 14,
          minimap: {
            enabled: false,
          },
          smoothScrolling: true,
          padding: {
            top: 20,
          },
          scrollBeyondLastLine: false,
          automaticLayout: true,
        }}
      />

    </div>

  );

};

export default CodeEditor;