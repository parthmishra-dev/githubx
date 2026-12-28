import React, { useState, useEffect } from "react";
import { getWorkflowById } from "../../api/workflow.api";
import toast from "react-hot-toast";

const WorkflowRunDetails = ({ workflowId, onBack }) => {
  const [workflow, setWorkflow] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchWorkflow = async () => {
    try {
      const res = await getWorkflowById(workflowId);
      if (res.data.success) {
        setWorkflow(res.data.workflow);
      }
    } catch {
      toast.error("Failed to fetch workflow run details");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkflow();

    const intervalId = setInterval(() => {
      fetchWorkflow();
    }, 2000); // Fast polling for logs
    return () => clearInterval(intervalId);
  }, [workflowId]);

  if (loading && !workflow) {
    return <div className="loading-state">Loading run details...</div>;
  }

  if (!workflow) {
    return <div className="empty-state">Workflow not found.</div>;
  }

  return (
    <div className="workflow-run-details">
      <div className="actions-header" style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '20px' }}>
        <button className="btn btn-sm btn-secondary" onClick={onBack}>
          &larr; Back
        </button>
        <div>
          <h2 style={{ margin: 0 }}>
            {workflow.name} 
            <span style={{ fontSize: '0.9rem', marginLeft: '10px', color: 'var(--text-muted)', fontWeight: 'normal' }}>
              #{workflow._id.substring(workflow._id.length - 6)}
            </span>
          </h2>
          <p className="muted" style={{ margin: '5px 0 0 0' }}>Status: <strong>{workflow.status}</strong></p>
        </div>
      </div>

      <div className="workflow-jobs-container" style={{ display: 'flex', gap: '20px' }}>
        <div className="workflow-sidebar" style={{ flex: '0 0 250px', borderRight: '1px solid #30363d', paddingRight: '20px' }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '10px' }}>Jobs</h3>
          <div className="jobs-list">
            {workflow.jobs.map(job => (
              <div key={job._id} style={{ padding: '10px', border: '1px solid #30363d', borderRadius: '6px', marginBottom: '10px', backgroundColor: job.status === 'running' ? '#1f2937' : 'transparent' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <strong>{job.name}</strong>
                  <span>
                    {job.status === "success" && "✅"}
                    {job.status === "failed" && "❌"}
                    {job.status === "running" && "🔄"}
                    {job.status === "pending" && "⏳"}
                    {job.status === "cancelled" && "⏹"}
                  </span>
                </div>
                <div className="muted" style={{ fontSize: '0.8rem', marginTop: '5px' }}>
                  {job.status}
                </div>
              </div>
            ))}
          </div>
        </div>
        
        <div className="workflow-logs-view" style={{ flex: 1 }}>
          <h3 style={{ fontSize: '1rem', marginBottom: '10px' }}>Execution Logs</h3>
          <div style={{ 
            backgroundColor: 'var(--bg-primary)', 
            border: '1px solid #30363d', 
            borderRadius: '6px', 
            padding: '15px', 
            fontFamily: 'monospace',
            fontSize: '0.85rem',
            lineHeight: '1.5',
            color: 'var(--text-primary)',
            maxHeight: '600px',
            overflowY: 'auto',
            whiteSpace: 'pre-wrap'
          }}>
            {workflow.jobs.map(job => (
              <div key={job._id}>
                <div style={{ color: 'var(--primary)', marginBottom: '10px' }}>=== Job: {job.name} ===</div>
                {job.logs && job.logs.length > 0 ? (
                  job.logs.map((log, index) => (
                    <div key={index}>{log}</div>
                  ))
                ) : (
                  <div className="muted" style={{ fontStyle: 'italic' }}>Waiting for logs...</div>
                )}
                <br />
              </div>
            ))}
            
            {workflow.logs && workflow.logs.length > 0 && (
              <div style={{ marginTop: '20px', borderTop: '1px dashed #30363d', paddingTop: '10px' }}>
                <div style={{ color: 'var(--primary)', marginBottom: '10px' }}>=== Workflow Summary ===</div>
                {workflow.logs.map((log, i) => (
                  <div key={i}>{log}</div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkflowRunDetails;
