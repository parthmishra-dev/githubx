// src/components/pullRequest/CreatePullRequest.jsx
import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Navbar from "../common/Navbar";
import { getBranches } from "../../api/branch.api";
import { createPullRequest } from "../../api/pullRequest.api";
import { getRepoTemplates } from "../../api/repo.api";
import { getLabels, createLabel } from "../../api/label.api";
import { getMilestones } from "../../api/milestone.api";
import "../../styles/pullRequest.css";

const CreatePullRequest = () => {
  const { repoId } = useParams();
  const navigate = useNavigate();

  const [branches, setBranches] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    sourceBranch: "",
    targetBranch: "",
    milestone: "",
    labels: []
  });
  const [loading, setLoading] = useState(false);
  const [labelsList, setLabelsList] = useState([]);
  const [milestonesList, setMilestonesList] = useState([]);

  const [newLabelName, setNewLabelName] = useState("");
  const [isCreatingLabel, setIsCreatingLabel] = useState(false);

  const handleCreateLabel = async () => {
    if (!newLabelName.trim()) return;
    const existing = labelsList.find(l => l.name.toLowerCase() === newLabelName.trim().toLowerCase());
    if (existing) {
      if (!formData.labels.includes(existing._id)) {
        handleLabelToggle(existing._id);
      }
      setNewLabelName("");
      return;
    }
    
    try {
      setIsCreatingLabel(true);
      const labelHash = [...newLabelName.trim()].reduce(
        (hash, character) => character.charCodeAt(0) + ((hash << 5) - hash),
        0
      );
      const randomColor = `#${(Math.abs(labelHash) & 0xffffff).toString(16).padStart(6, "0")}`;
      const res = await createLabel({
        name: newLabelName.trim(),
        color: randomColor,
        description: "",
        repositoryId: repoId
      });
      const payload = res.data.data || res.data;
      const newLabel = payload.label;
      if (newLabel) {
        setLabelsList(prev => [...prev, newLabel]);
        setFormData(prev => ({ ...prev, labels: [...prev.labels, newLabel._id] }));
        setNewLabelName("");
        toast.success("Label created");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to create label");
    } finally {
      setIsCreatingLabel(false);
    }
  };

  const handleLabelKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault(); // Prevent form submission
      handleCreateLabel();
    }
  };

  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const res = await getBranches(repoId);
        const unwrapped = res.data?.data || res.data || {};
        const branchList = unwrapped.branches || [];
        setBranches(branchList);
        if (branchList.length >= 2) {
          setFormData((prev) => ({
            ...prev,
            sourceBranch: branchList[1]?.name || "",
            targetBranch: branchList[0]?.name || "",
          }));
        } else if (branchList.length === 1) {
          setFormData((prev) => ({
            ...prev,
            targetBranch: branchList[0]?.name || "",
          }));
        }
      } catch {
        toast.error("Failed to load branches");
      }
    };
    const fetchMetadata = async () => {
      try {
        const [tplRes, lblRes, msRes] = await Promise.all([
          getRepoTemplates(repoId),
          getLabels(repoId),
          getMilestones(repoId)
        ]);
        
        if (tplRes.data?.prTemplate) {
          setFormData(prev => ({ ...prev, description: tplRes.data.prTemplate }));
        }

        const unwrappedLbl = lblRes.data.data || lblRes.data;
        setLabelsList(unwrappedLbl.labels || []);
        
        const unwrappedMs = msRes.data.data || msRes.data;
        setMilestonesList(unwrappedMs.milestones || []);
      } catch (err) {
        console.error("Failed to load PR metadata", err);
      }
    };
    if (repoId) {
      fetchBranches();
      fetchMetadata();
    }
  }, [repoId]);

  const handleLabelToggle = (labelId) => {
    setFormData(prev => {
      const isSelected = prev.labels.includes(labelId);
      if (isSelected) return { ...prev, labels: prev.labels.filter(id => id !== labelId) };
      return { ...prev, labels: [...prev.labels, labelId] };
    });
  };

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      toast.error("Title is required");
      return;
    }
    if (!formData.sourceBranch || !formData.targetBranch) {
      toast.error("Select both source and target branches");
      return;
    }
    if (formData.sourceBranch === formData.targetBranch) {
      toast.error("Source and target branches must be different");
      return;
    }

    try {
      setLoading(true);
      await createPullRequest({
        repositoryId: repoId,
        title: formData.title,
        description: formData.description,
        sourceBranch: formData.sourceBranch,
        targetBranch: formData.targetBranch,
        milestone: formData.milestone,
        labels: formData.labels,
      });
      toast.success("Pull request created 🚀");
      setTimeout(() => navigate(`/repo/${repoId}`, { state: { activeTab: "pullRequests" } }), 800);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to create pull request");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="pr-detail-container" style={{ maxWidth: '800px', margin: '40px auto' }}>
        
        <div className="pr-detail-header" style={{ marginBottom: '24px' }}>
          <div className="pr-title-area">
            <h1>Create Pull Request</h1>
            <div className="pr-header-meta">
              <span>Compare changes between branches and request a review before merging.</span>
            </div>
          </div>
        </div>

        <div className="pr-add-comment-box" style={{ padding: '24px' }}>
          <form onSubmit={handleSubmit} className="pr-create-form">
            <div className="pr-form-group">
              <label>Title <span style={{color: 'var(--pr-danger-red)'}}>*</span></label>
              <input
                type="text"
                name="title"
                placeholder="e.g. Add dark mode support"
                value={formData.title}
                onChange={handleChange}
                required
                className="pr-input"
              />
            </div>
            
            <div className="pr-form-group">
              <label>Description</label>
              <textarea
                rows="6"
                name="description"
                placeholder="Describe your changes in detail..."
                value={formData.description}
                onChange={handleChange}
                className="pr-textarea"
              />
            </div>

            <div className="pr-branches-info" style={{ display: 'flex', gap: '20px', alignItems: 'center', marginTop: '8px' }}>
              <div className="pr-form-group" style={{ flex: 1 }}>
                <label>Source Branch <span style={{color: 'var(--pr-danger-red)'}}>*</span></label>
                <select
                  name="sourceBranch"
                  value={formData.sourceBranch}
                  onChange={handleChange}
                  required
                  className="pr-select"
                >
                  <option value="">Select branch</option>
                  {branches.map((b) => (
                    <option key={b._id || b.name} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div style={{ color: 'var(--text-muted)', marginTop: '24px' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </div>

              <div className="pr-form-group" style={{ flex: 1 }}>
                <label>Target Branch <span style={{color: 'var(--pr-danger-red)'}}>*</span></label>
                <select
                  name="targetBranch"
                  value={formData.targetBranch}
                  onChange={handleChange}
                  required
                  className="pr-select"
                >
                  <option value="">Select branch</option>
                  {branches.map((b) => (
                    <option key={b._id || b.name} value={b.name}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pr-form-group" style={{ marginTop: "20px" }}>
              <label htmlFor="milestone">Milestone</label>
              <select
                id="milestone"
                name="milestone"
                value={formData.milestone}
                onChange={handleChange}
                className="pr-select"
              >
                <option value="">No milestone</option>
                {milestonesList.map((milestone) => (
                  <option key={milestone._id} value={milestone._id}>
                    {milestone.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="pr-form-group" style={{ marginTop: "20px" }}>
              <label>Labels</label>
              
              <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
                <input 
                  type="text" 
                  placeholder="Type to search or create a label..." 
                  value={newLabelName}
                  onChange={(e) => setNewLabelName(e.target.value)}
                  onKeyDown={handleLabelKeyDown}
                  className="pr-input"
                  style={{ flex: 1, padding: "8px 12px", minHeight: "36px", fontSize: "13px" }}
                />
                <button 
                  type="button"
                  onClick={handleCreateLabel}
                  className="pr-btn pr-btn-secondary"
                  style={{ padding: "8px 16px", minHeight: "36px", display: "flex", alignItems: "center", gap: "6px" }}
                  disabled={isCreatingLabel || !newLabelName.trim()}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19"></line>
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                  </svg>
                  Add Label
                </button>
              </div>

              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", minHeight: "42px", border: "1px solid var(--border-color)", padding: "10px", borderRadius: "var(--radius-md)", background: "rgba(2, 6, 23, 0.52)" }}>
                {labelsList.length === 0 ? (
                  <span style={{ fontSize: "13px", color: "var(--text-muted)", padding: "4px" }}>No labels available</span>
                ) : (
                  labelsList
                    .filter(lbl => lbl.name.toLowerCase().includes(newLabelName.trim().toLowerCase()))
                    .map(lbl => {
                      const isSelected = formData.labels.includes(lbl._id);
                      return (
                        <div
                          key={lbl._id}
                          onClick={() => handleLabelToggle(lbl._id)}
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: "6px",
                            cursor: "pointer",
                            background: isSelected ? `${lbl.color}20` : "rgba(255, 255, 255, 0.05)",
                            border: `1px solid ${isSelected ? lbl.color : 'transparent'}`,
                            padding: "4px 10px",
                            borderRadius: "12px",
                            transition: "all 0.2s"
                          }}
                        >
                          <span style={{ display: "inline-block", width: "12px", height: "12px", borderRadius: "50%", backgroundColor: lbl.color }}></span>
                          <span style={{ fontSize: "12px", color: isSelected ? lbl.color : "var(--text-secondary)", fontWeight: isSelected ? "600" : "normal" }}>
                            {lbl.name}
                          </span>
                        </div>
                      );
                    })
                )}
                {labelsList.length > 0 && labelsList.filter(lbl => lbl.name.toLowerCase().includes(newLabelName.trim().toLowerCase())).length === 0 && (
                  <span style={{ fontSize: "13px", color: "var(--text-muted)", padding: "4px" }}>Press Enter to create '{newLabelName}'</span>
                )}
              </div>
              <p style={{ fontSize: "12px", color: "var(--text-dim)", marginTop: "8px" }}>
                Click to toggle labels for this pull request.
              </p>
            </div>

            <div className="pr-actions" style={{ background: 'transparent', padding: '24px 0 0 0', marginTop: '16px', borderTop: '1px solid var(--border-color)' }}>
              <button 
                type="button" 
                className="pr-btn pr-btn-secondary" 
                onClick={() => navigate(`/repo/${repoId}`, { state: { activeTab: "pullRequests" } })}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="pr-btn pr-btn-primary" 
                disabled={loading}
                style={{ padding: '10px 24px', fontSize: '15px' }}
              >
                {loading ? "Creating..." : "Create Pull Request"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default CreatePullRequest;
