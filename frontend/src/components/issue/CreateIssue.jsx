// src/components/issue/CreateIssue.jsx
import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import Navbar from "../common/Navbar";
import { createIssue } from "../../api/issue.api";
import { getRepoTemplates } from "../../api/repo.api";
import CustomDropdown from "../common/CustomDropdown";
import "../../styles/issue.css";

const CreateIssue = () => {
  const { repoId } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ title: "", description: "", type: "task", priority: "medium" });
  const [loading, setLoading] = useState(false);

  React.useEffect(() => {
    const fetchMetadata = async () => {
      try {
        const tplRes = await getRepoTemplates(repoId);
        if (tplRes.data?.issueTemplate) {
          setFormData(prev => ({ ...prev, description: tplRes.data.issueTemplate }));
        }
      } catch (err) {
        console.error("Failed to load metadata", err);
      }
    };
    if (repoId) fetchMetadata();
  }, [repoId]);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) {
      toast.error("Fill all required fields");
      return;
    }
    try {
      setLoading(true);
      await createIssue({ ...formData, repository: repoId });
      toast.success("Issue created 🐞");
      setTimeout(() => navigate(`/repo/${repoId}`, { state: { activeTab: "issues" } }), 800);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to create issue");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="issue-page">
        <div className="issue-container">
          <div className="repo-header-section">
            <h1>Open a new issue</h1>
            <p className="repo-subtitle">
              Describe the problem or feature request clearly to help others understand.
            </p>
          </div>
          <form onSubmit={handleSubmit} className="issue-form">
            <div className="issue-group">
              <label>Title *</label>
              <input
                type="text"
                name="title"
                placeholder="Bug: login page crashes on submit"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>
            <div className="issue-group">
              <label>Description *</label>
              <textarea
                rows="7"
                name="description"
                placeholder="Describe the issue in detail..."
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>
            
            <div style={{ display: "flex", gap: "20px", marginBottom: "20px" }}>
              <div className="issue-group" style={{ flex: 1, zIndex: 10 }}>
                <label>Type</label>
                <CustomDropdown
                  options={[
                    { value: 'bug', label: 'Bug', icon: '🐞' },
                    { value: 'feature', label: 'Feature', icon: '✨' },
                    { value: 'enhancement', label: 'Enhancement', icon: '🚀' },
                    { value: 'task', label: 'Task', icon: '✅' },
                    { value: 'incident', label: 'Incident', icon: '🔥' },
                    { value: 'security', label: 'Security', icon: '🔒' },
                    { value: 'documentation', label: 'Documentation', icon: '📚' },
                    { value: 'question', label: 'Question', icon: '❓' }
                  ]}
                  value={formData.type || "task"}
                  onChange={(val) => setFormData(prev => ({ ...prev, type: val }))}
                />
              </div>

              <div className="issue-group" style={{ flex: 1, zIndex: 10 }}>
                <label>Priority</label>
                <CustomDropdown
                  options={[
                    { value: 'low', label: 'Low', icon: '🔽' },
                    { value: 'medium', label: 'Medium', icon: '➖' },
                    { value: 'high', label: 'High', icon: '🔼' },
                    { value: 'critical', label: 'Critical', icon: '⚠️' },
                    { value: 'blocker', label: 'Blocker', icon: '⛔' }
                  ]}
                  value={formData.priority || "medium"}
                  onChange={(val) => setFormData(prev => ({ ...prev, priority: val }))}
                />
              </div>
            </div>


            <button className="btn-primary" disabled={loading}>
              {loading ? "Submitting..." : "Submit Issue"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default CreateIssue;
