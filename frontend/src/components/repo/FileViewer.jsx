import React, {
  useState,
  useEffect,
  useMemo,
} from "react";

import Prism from "prismjs";

import "prismjs/themes/prism-tomorrow.css";

import "prismjs/components/prism-jsx";
import "prismjs/components/prism-javascript";
import "prismjs/components/prism-css";
import "prismjs/components/prism-json";
import "prismjs/components/prism-markdown";
import "prismjs/components/prism-bash";
import "prismjs/components/prism-python";

import "../../styles/FileViewer.css";

const FileViewer = ({
  content = [],
}) => {
  const [selectedFile, setSelectedFile] =
    useState(null);

  useEffect(() => {
    Prism.highlightAll();
  }, [selectedFile]);

  const normalizedFiles =
    useMemo(() => {
      return content.map(
        (item) => ({
          name:
            item.fileName ||
            item.name ||
            (item.path
              ? item.path
                  .split("/")
                  .pop()
              : "unknown"),

          path:
            item.path ||
            item.fileName ||
            item.name ||
            "unknown",

          content:
            item.code ||
            item.content ||
            "",

          type:
            item.type ||
            "file",
        })
      );
    }, [content]);

  const getLanguage = (
    filename
  ) => {
    const extension =
      filename
        .split(".")
        .pop()
        ?.toLowerCase();

    const languageMap = {
      js: "javascript",
      jsx: "jsx",
      ts: "typescript",
      tsx: "tsx",
      json: "json",
      html: "html",
      css: "css",
      scss: "scss",
      md: "markdown",
      py: "python",
      java: "java",
      cpp: "cpp",
      c: "c",
      sh: "bash",
      yml: "yaml",
      yaml: "yaml",
    };

    return (
      languageMap[
        extension
      ] || "javascript"
    );
  };

  const getFileIcon = (
    filename
  ) => {
    const extension =
      filename
        .split(".")
        .pop()
        ?.toLowerCase();

    switch (extension) {
      case "js":
      case "jsx":
        return "🟨";

      case "css":
      case "scss":
        return "🎨";

      case "json":
        return "🟫";

      case "md":
        return "📘";

      case "html":
        return "🌐";

      case "py":
        return "🐍";

      default:
        return "📄";
    }
  };

  const renderLineNumbers =
    (content) => {
      return content
        .split("\n")
        .map(
          (_, index) => (
            <span
              key={index}
            >
              {index + 1}
            </span>
          )
        );
    };

  if (selectedFile) {
    const language =
      getLanguage(
        selectedFile.name
      );

    return (
      <div className="github-file-viewer">

        {/* TOP BAR */}

        <div className="viewer-topbar">

          <div className="viewer-left">

            <button
              className="viewer-back-btn"
              onClick={() =>
                setSelectedFile(
                  null
                )
              }
            >
              ← Back
            </button>

            <div className="viewer-file-info">

              <span className="viewer-file-icon">
                {getFileIcon(
                  selectedFile.name
                )}
              </span>

              <span className="viewer-file-name">
                {
                  selectedFile.path
                }
              </span>
            </div>
          </div>

          <div className="viewer-language">
            {language}
          </div>
        </div>

        {/* CODE VIEWER */}

        <div className="code-viewer-wrapper">

          <div className="line-numbers">
            {renderLineNumbers(
              selectedFile.content
            )}
          </div>

          <pre className="code-container">
            <code
              className={`language-${language}`}
            >
              {selectedFile.content ||
                "// Empty file"}
            </code>
          </pre>
        </div>
      </div>
    );
  }

  return (
    <div className="github-file-viewer">

      {/* FILE EXPLORER HEADER */}

      <div className="explorer-header">

        <div className="explorer-title">
          📁 Repository Files
        </div>

        <div className="explorer-count">
          {
            normalizedFiles.length
          }{" "}
          files
        </div>
      </div>

      {/* FILE LIST */}

      <div className="github-file-list">

        {normalizedFiles
          .length === 0 ? (
          <div className="empty-files">
            <div className="empty-icon">
              📂
            </div>

            <h3>
              No files found
            </h3>

            <p>
              This repository
              does not contain
              any files yet.
            </p>
          </div>
        ) : (
          normalizedFiles.map(
            (
              file,
              index
            ) => (
              <div
                key={index}
                className="github-file-row"
                onClick={() =>
                  setSelectedFile(
                    file
                  )
                }
              >
                <div className="file-row-left">

                  <span className="file-type-icon">
                    {getFileIcon(
                      file.name
                    )}
                  </span>

                  <span className="github-file-name">
                    {file.name}
                  </span>
                </div>

                <div className="file-row-right">
                  Open →
                </div>
              </div>
            )
          )
        )}
      </div>
    </div>
  );
};

export default FileViewer;
