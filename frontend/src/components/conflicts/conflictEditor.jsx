import React, {
  useMemo,
  useState,
} from "react";

import CodeEditor from "../repo/codeEditor";

const ConflictEditor = ({
  conflict,
  onSave,
  onClose,
}) => {

  /* ========================================
      INITIAL CONFLICT CODE
  ======================================== */

  const initialCode =
    useMemo(() => {

      return `<<<<<<< SOURCE
${conflict.sourceContent}

=======
${conflict.targetContent}
>>>>>>> TARGET`;

    }, [conflict]);

  const [code, setCode] =
    useState(initialCode);

  /* ========================================
      DETECT FILE LANGUAGE
  ======================================== */

  const detectLanguage = (
    filename
  ) => {

    if (!filename)
      return "javascript";

    const extension =
      filename
        .split(".")
        .pop()
        .toLowerCase();

    const languageMap = {
      js: "javascript",
      jsx: "javascript",
      ts: "typescript",
      tsx: "typescript",
      py: "python",
      java: "java",
      cpp: "cpp",
      c: "c",
      cs: "csharp",
      php: "php",
      go: "go",
      rb: "ruby",
      rs: "rust",
      json: "json",
      html: "html",
      css: "css",
      scss: "scss",
      md: "markdown",
      yml: "yaml",
      yaml: "yaml",
      xml: "xml",
      sh: "shell",
    };

    return (
      languageMap[
        extension
      ] || "javascript"
    );

  };

  const language =
    detectLanguage(
      conflict.filename
    );

  /* ========================================
      SAVE HANDLER
  ======================================== */

  const handleSave = () => {

    if (
      !code ||
      code.trim() === ""
    ) {

      alert(
        "Resolved code cannot be empty"
      );

      return;

    }

    onSave(code);

  };

  /* ========================================
      JSX
  ======================================== */

  return (

    <div className="editor-overlay">

      <div className="editor-modal">

        {/* ========================================
            HEADER
        ======================================== */}

        <div className="editor-header">

          <div>

            <h2>
              Resolve Conflict
            </h2>

            <p
              style={{
                color: "#8b949e",
                marginTop: "6px",
                fontSize: "14px",
              }}
            >
              {conflict.filename}
            </p>

          </div>

          <button
            onClick={onClose}
          >
            ✕
          </button>

        </div>

        {/* ========================================
            INFO BAR
        ======================================== */}

        <div
          style={{
            display: "flex",
            gap: "12px",
            padding: "14px 20px",
            borderBottom:
              "1px solid rgba(255,255,255,0.08)",
            background:
              "rgba(255,255,255,0.02)",
            flexWrap: "wrap",
          }}
        >

          <span
            style={{
              background:
                "rgba(63,185,80,0.15)",
              color: "#3fb950",
              padding:
                "6px 12px",
              borderRadius: "999px",
              fontSize: "12px",
              fontWeight: "700",
            }}
          >
            SOURCE
          </span>

          <span
            style={{
              background:
                "rgba(248,81,73,0.15)",
              color: "#f85149",
              padding:
                "6px 12px",
              borderRadius: "999px",
              fontSize: "12px",
              fontWeight: "700",
            }}
          >
            TARGET
          </span>

          <span
            style={{
              background:
                "rgba(88,166,255,0.15)",
              color: "#58a6ff",
              padding:
                "6px 12px",
              borderRadius: "999px",
              fontSize: "12px",
              fontWeight: "700",
            }}
          >
            {language.toUpperCase()}
          </span>

        </div>

        {/* ========================================
            CODE EDITOR
        ======================================== */}

        <div
          style={{
            padding: "20px",
          }}
        >

          <CodeEditor
            language={language}
            value={code}
            onChange={(value) =>
              setCode(value || "")
            }
          />

        </div>

        {/* ========================================
            ACTIONS
        ======================================== */}

        <div className="editor-actions">

          <button
            className="save-btn"
            onClick={handleSave}
          >
            Save Resolution
          </button>

        </div>

      </div>

    </div>

  );

};

export default ConflictEditor;
