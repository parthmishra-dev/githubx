import React from "react";

import "../../styles/dashboard.css";

const MergeConflictModal = ({
  isOpen,
  conflicts,
  onClose,
  onAcceptSource,
  onAcceptTarget,
  onManualResolve,
}) => {
  if (!isOpen) return null;

  return (
    <div className="conflict-overlay">
      <div className="conflict-modal">

        {/* HEADER */}
        <div className="conflict-header">
          <div>
            <h2>⚠ Merge Conflict Detected</h2>

            <p>
              Resolve conflicting code before merging branches.
            </p>
          </div>

          <button
            className="close-btn"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        {/* CONFLICTS */}
        <div className="conflict-list">
          {conflicts?.map((conflict, index) => (
            <div
              key={index}
              className="conflict-card"
            >
              <h3>{conflict.filename}</h3>

              <p className="conflict-message">
                {conflict.message}
              </p>

              <div className="code-sections">

                {/* SOURCE */}
                <div className="code-box source-box">
                  <div className="code-header">
                    Source Branch
                  </div>

                  <pre>
                    {conflict.sourceContent}
                  </pre>

                  <button
                    className="source-btn"
                    onClick={() =>
                      onAcceptSource(conflict)
                    }
                  >
                    Accept Source
                  </button>
                </div>

                {/* TARGET */}
                <div className="code-box target-box">
                  <div className="code-header">
                    Target Branch
                  </div>

                  <pre>
                    {conflict.targetContent}
                  </pre>

                  <button
                    className="target-btn"
                    onClick={() =>
                      onAcceptTarget(conflict)
                    }
                  >
                    Accept Target
                  </button>
                </div>
              </div>

              {/* MANUAL */}
              <button
                className="manual-btn"
                onClick={() =>
                  onManualResolve(conflict)
                }
              >
                Manual Resolve
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default MergeConflictModal;