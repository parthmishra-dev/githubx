import React, { useState, useEffect } from "react";
import {
  getDeploymentHistory,
  createDeployment,
  getBuildLogs,
} from "../../api/deployment.api";
import apiClient from "../../api/apiClient";
import "../../styles/deployment.css";
import toast from 'react-hot-toast';

const RepoDeploymentsTab = ({ repoId }) => {
  const [deployments, setDeployments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deployLoading, setDeployLoading] = useState(false);
  const [selectedDeployment, setSelectedDeployment] = useState(null);
  const [logs, setLogs] = useState([]);
  const [logsLoading, setLogsLoading] = useState(false);

  const fetchDeployments = async () => {
    try {
      setLoading(true);
      const res = await getDeploymentHistory(repoId);
      const data = res.data.data || res.data;
      setDeployments(data.deployments || []);
    } catch (err) {
      console.error("Failed to load deployments", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeployments();
  }, [repoId]);

  const handleDeploy = async () => {
    try {
      setDeployLoading(true);
      await createDeployment(repoId, {
        branch: "main",
        commit: "latest", // Simplified for UI purposes
      });
      await fetchDeployments();
    } catch (err) {
      console.error("Failed to create deployment", err);
    } finally {
      setDeployLoading(false);
    }
  };

  const openLogs = async (deployment) => {
    setSelectedDeployment(deployment);
    setLogs([]);
    try {
      setLogsLoading(true);
      const res = await getBuildLogs(deployment._id);
      const data = res.data.data || res.data;
      setLogs(data.logs || []);
    } catch (err) {
      console.error("Failed to load logs", err);
      setLogs(["Failed to load logs"]);
    } finally {
      setLogsLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "SUCCESS":
        return "#2ea043"; // Green
      case "FAILED":
        return "#f85149"; // Red
      case "BUILDING":
      case "DEPLOYING":
      case "RUNNING":
        return "#58a6ff"; // Blue
      default:
        return "#8b949e"; // Gray
    }
  };

  return (
    <div className="repo-section deployments-container">
      <div className="section-header">
        <h2>Deployments</h2>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            className="repo-action-btn"
            onClick={async () => {
              const toastId = (await import("react-hot-toast")).default.loading("AI is generating release notes...");
              try {
                const res = await apiClient.post("/api/ai-generators/generate-release-notes", { repositoryId: repoId });
                (await import("react-hot-toast")).default.success("Release notes generated!", { id: toastId });
                
                const data = res.data.data || res.data;
                const releaseNotes = data.releaseNotes || "No release notes returned.";
                console.log(releaseNotes);
                toast(releaseNotes);
              } catch (err) {
                console.error(err);
                (await import("react-hot-toast")).default.error("Failed to generate release notes", { id: toastId });
              }
            }}
          >
            📝 Generate Release Notes
          </button>
          <button
            className="btn-create"
            onClick={handleDeploy}
            disabled={deployLoading}
          >
            {deployLoading ? "Deploying..." : "🚀 Trigger Deployment"}
          </button>
        </div>
      </div>

      {loading ? (
        <div className="loading-state" style={{ padding: '48px 0', color: 'var(--text-secondary)' }}>
          <p>Loading deployments...</p>
        </div>
      ) : deployments.length === 0 ? (
        <div className="empty-state" style={{ padding: '64px 24px', background: 'var(--surface-color)', borderRadius: '12px', border: '1px solid var(--border-color)', marginTop: '24px' }}>
          <div className="empty-icon" style={{ fontSize: '48px', marginBottom: '16px' }}>☁️</div>
          <h3 style={{ fontSize: '20px', fontWeight: '600', color: 'var(--text-primary)', marginBottom: '8px' }}>No deployments yet</h3>
          <p style={{ color: 'var(--text-secondary)' }}>Trigger your first deployment to see the pipeline here.</p>
        </div>
      ) : (
        <div className="deployment-list" style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '24px' }}>
          {deployments.map((dep) => (
            <div
              key={dep._id}
              className="deployment-card"
              onClick={() => openLogs(dep)}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '20px 24px',
                background: 'var(--surface-color)',
                borderRadius: '12px',
                border: '1px solid var(--border-color)',
                cursor: 'pointer',
                transition: 'transform 0.2s ease, border-color 0.2s ease'
              }}
            >
              <div className="dep-left" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                <div
                  className="status-dot"
                  style={{ backgroundColor: getStatusColor(dep.status), width: '12px', height: '12px', borderRadius: '50%', boxShadow: `0 0 8px ${getStatusColor(dep.status)}40` }}
                ></div>
                <div>
                  <strong style={{ fontSize: '16px', color: 'var(--text-primary)', display: 'block', marginBottom: '4px' }}>{dep.environment?.name || "production"}</strong>
                  <div className="dep-meta" style={{ fontSize: '13px', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ background: 'var(--bg-color)', padding: '2px 6px', borderRadius: '4px', border: '1px solid var(--border-color)' }}>{dep.branch}</span> 
                    <span>•</span> 
                    <span style={{ fontFamily: 'monospace' }}>{dep.commit}</span>
                  </div>
                </div>
              </div>
              <div className="dep-right" style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
                <span
                  className="dep-badge"
                  style={{
                    color: getStatusColor(dep.status),
                    borderColor: getStatusColor(dep.status),
                    border: '1px solid',
                    padding: '4px 12px',
                    borderRadius: '16px',
                    fontSize: '12px',
                    fontWeight: '600',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px'
                  }}
                >
                  {dep.status}
                </span>
                <span className="dep-time" style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  {new Date(dep.createdAt).toLocaleString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedDeployment && (
        <div className="modal-overlay" onClick={() => setSelectedDeployment(null)}>
          <div className="modal-content terminal-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                Build Logs: {selectedDeployment.environment?.name || "production"} (
                {selectedDeployment.status})
              </h2>
              <button
                className="close-btn"
                onClick={() => setSelectedDeployment(null)}
              >
                ×
              </button>
            </div>
            <div className="terminal-window">
              {logsLoading ? (
                <div className="terminal-line">Loading logs...</div>
              ) : logs.length === 0 ? (
                <div className="terminal-line">No logs available.</div>
              ) : (
                logs.map((log, index) => (
                  <div key={index} className="terminal-line">
                    <span className="terminal-prompt">$</span> {log}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RepoDeploymentsTab;
