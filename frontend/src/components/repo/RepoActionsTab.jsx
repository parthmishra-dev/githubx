import React, { useState, useEffect } from "react";
import { getRepositoryWorkflows, executeWorkflow, cancelWorkflow } from "../../api/workflow.api";
import toast from "react-hot-toast";
import WorkflowRunDetails from "./WorkflowRunDetails";
import "../../styles/repo.css"; // Reuse existing repo styles

const RepoActionsTab = ({ repositoryId }) => {
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedWorkflowId, setSelectedWorkflowId] = useState(null);

  const fetchWorkflows = async () => {
    try {
      setLoading(true);
      const res = await getRepositoryWorkflows(repositoryId);
      if (res.data.success) {
        setWorkflows(res.data.workflows || []);
      }
    } catch {
      toast.error("Failed to load workflows");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkflows();
    
    // Polling for live updates
    const intervalId = setInterval(() => {
      if (!selectedWorkflowId) {
        fetchWorkflows();
      }
    }, 5000);
    return () => clearInterval(intervalId);
  }, [repositoryId, selectedWorkflowId]);

  const handleExecute = async (workflowId) => {
    try {
      await executeWorkflow(workflowId);
      toast.success("Workflow triggered");
      fetchWorkflows();
    } catch {
      toast.error("Failed to trigger workflow");
    }
  };

  const handleCancel = async (workflowId) => {
    try {
      await cancelWorkflow(workflowId);
      toast.success("Workflow cancelled");
      fetchWorkflows();
    } catch {
      toast.error("Failed to cancel workflow");
    }
  };

  if (selectedWorkflowId) {
    return (
      <WorkflowRunDetails 
        workflowId={selectedWorkflowId} 
        onBack={() => {
          setSelectedWorkflowId(null);
          fetchWorkflows();
        }} 
      />
    );
  }

  return (
    <div className="repo-actions-tab">
      <div className="actions-header">
        <h2>Actions (CI/CD)</h2>
        <p className="muted">View and manage your automated workflows.</p>
      </div>

      {loading && workflows.length === 0 ? (
        <div className="loading-state">Loading workflows...</div>
      ) : workflows.length === 0 ? (
        <div className="empty-state">
          <h3>No workflows found</h3>
          <p className="muted">Create a `.github/workflows/main.yml` file to get started.</p>
        </div>
      ) : (
        <div className="workflows-list">
          {workflows.map((wf) => (
            <div key={wf._id} className="workflow-card">
              <div className="workflow-card-main">
                <div className="workflow-status-icon">
                  {wf.status === "success" && <span style={{ color: "#2ea043" }}>✅</span>}
                  {wf.status === "failed" && <span style={{ color: "#f85149" }}>❌</span>}
                  {wf.status === "running" && <span style={{ color: "#e3b341" }}>🔄</span>}
                  {wf.status === "pending" && <span style={{ color: "#8b949e" }}>⏳</span>}
                  {wf.status === "cancelled" && <span style={{ color: "#8b949e" }}>⏹</span>}
                </div>
                <div className="workflow-info">
                  <h4 onClick={() => setSelectedWorkflowId(wf._id)} className="workflow-title-link">
                    {wf.name}
                  </h4>
                  <p className="muted" style={{ fontSize: '0.85rem' }}>
                    Triggered by <strong>{wf.trigger}</strong> • {new Date(wf.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="workflow-actions">
                {wf.status === "running" || wf.status === "pending" ? (
                  <button className="btn btn-sm btn-danger" onClick={() => handleCancel(wf._id)}>
                    Cancel
                  </button>
                ) : (
                  <button className="btn btn-sm btn-secondary" onClick={() => handleExecute(wf._id)}>
                    Re-run
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RepoActionsTab;
