// src/components/repo/RepoIssuesTab.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { getRepositoryIssues, deleteIssue } from "../../api/issue.api";
import apiClient from "../../api/apiClient";
import RepoLabels from "./RepoLabels";
import RepoMilestones from "./RepoMilestones";
import RepoFilters from "./RepoFilters";
import "../../styles/issue.css";

const RepoIssuesTab = ({ repoId }) => {
  const navigate = useNavigate();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [subTab, setSubTab] = useState("issues"); // "issues", "labels", "milestones", "filters"

  useEffect(() => {
    const fetchIssues = async () => {
      try {
        const res = await getRepositoryIssues(repoId);
        const unwrapped = res.data.data || res.data;
        setIssues(unwrapped.issues || []);
      } catch (error) {
        console.error("Failed to load issues", error);
      } finally {
        setLoading(false);
      }
    };
    if (repoId) fetchIssues();
  }, [repoId]);

  const filtered = issues.filter((i) => {
    // We can simulate parsing `searchQuery` like "status:open" or just title/description
    const hasStatusFilter = searchQuery.toLowerCase().includes("status:open") ? "open" : searchQuery.toLowerCase().includes("status:closed") ? "closed" : null;
    
    let matchesStatus = true;
    if (hasStatusFilter) {
      matchesStatus = i.status === hasStatusFilter;
    }

    const cleanedQuery = searchQuery.replace(/status:\w+/i, "").trim().toLowerCase();
    
    const matchesSearch = !cleanedQuery || 
                          i.title?.toLowerCase().includes(cleanedQuery) || 
                          i.description?.toLowerCase().includes(cleanedQuery);
                          
    return matchesStatus && matchesSearch;
  });

  const handleDelete = async (e, issueId) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this issue?")) return;
    try {
      await deleteIssue(issueId);
      setIssues(issues.filter(i => i._id !== issueId));
      toast.success("Issue deleted");
    } catch {
      toast.error("Failed to delete issue");
    }
  };

  return (
    <div className="issue-container">
      <div className="issue-header" style={{ flexDirection: 'column', gap: '15px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
          <div className="issue-filter-tabs">
            {["issues", "labels", "milestones", "filters"].map((tab) => (
              <button
                key={tab}
                onClick={() => setSubTab(tab)}
                className={subTab === tab ? "issue-filter active" : "issue-filter"}
                style={{ textTransform: "capitalize" }}
              >
                {tab}
              </button>
            ))}
            {subTab === "issues" && (
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  className="repo-action-btn btn-primary"
                  onClick={() => navigate(`/issue/create/${repoId}`)}
                >
                  + New Issue
                </button>
                <button
                  className="repo-action-btn"
                  onClick={async () => {
                    const toastId = toast.loading("AI is scanning for TODOs...");
                    try {
                      await apiClient.post("/api/ai-generators/generate-issues", { repositoryId: repoId });
                      toast.success("Issues generated from TODOs!", { id: toastId });
                      window.location.reload();
                    } catch (error) {
                      console.error(error);
                      toast.error("Failed to generate issues", { id: toastId });
                    }
                  }}
                >
                  ✨ Generate from TODOs
                </button>
                <button
                  className="repo-action-btn"
                  onClick={async () => {
                    const toastId = toast.loading("AI is planning the sprint...");
                    try {
                      const res = await apiClient.post("/api/ai-generators/plan-sprint", { repositoryId: repoId });
                      const unwrapped = res.data.data || res.data;
                      toast.success(`Sprint Planned: ${unwrapped.plan.sprintName}`, { id: toastId });
                    } catch (error) {
                      console.error(error);
                      toast.error("Failed to plan sprint", { id: toastId });
                    }
                  }}
                >
                  🏃 Plan Sprint (AI)
                </button>
              </div>
            )}
          </div>
        </div>
        
        {subTab === "issues" && (
          <input
            type="text"
            placeholder="Search issues by title, description, or status:open..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="issue-search-input"
          />
        )}
      </div>

      {subTab === "labels" && <RepoLabels repoId={repoId} />}
      {subTab === "milestones" && <RepoMilestones repoId={repoId} />}
      {subTab === "filters" && (
        <RepoFilters
          repoId={repoId}
          onApplyFilter={(query) => {
            setSearchQuery(query);
            setSubTab("issues");
          }}
        />
      )}

      {subTab === "issues" && (
        <>
          {loading ? (
            <div className="empty-box">Loading issues…</div>
          ) : filtered.length > 0 ? (
        filtered.map((issue) => (
          <div
            className="issue-card"
            key={issue._id}
            onClick={() => navigate(`/repo/${repoId}/issue/${issue._id}`)}
            style={{ position: 'relative' }}
          >
            <div className="issue-card-topline">
              <span className={`status-badge ${issue.status}`}>
                {issue.status === "open" ? "🟢 Open" : "🔴 Closed"}
              </span>
              <h3>{issue.title}</h3>
            </div>
            <p className="issue-card-meta">
              by {issue.reporter?.username || issue.creator?.username || "unknown"} ·{" "}
              {new Date(issue.createdAt).toLocaleDateString()}
            </p>
            <button 
              className="delete-issue-btn"
              onClick={(e) => handleDelete(e, issue._id)}
              style={{ position: 'absolute', right: '10px', top: '10px', background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: '14px' }}
              title="Delete Issue"
            >
              🗑️
            </button>
          </div>
        ))
      ) : (
        <div className="empty-box">
          No issues found matching "{searchQuery}"
        </div>
      )}
        </>
      )}
    </div>
  );
};

export default RepoIssuesTab;
