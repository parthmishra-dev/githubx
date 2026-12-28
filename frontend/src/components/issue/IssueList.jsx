// src/components/issue/IssueList.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../common/Navbar";
import Skeleton from "../common/Skeleton";
import { getAllIssues, deleteIssue } from "../../api/issue.api";
import toast from 'react-hot-toast';
import "../../styles/issue.css";

const IssueList = () => {
  const navigate = useNavigate();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [issueToDelete, setIssueToDelete] = useState(null);

  const confirmDeleteIssue = async () => {
    if (!issueToDelete) return;
    try {
      await deleteIssue(issueToDelete);
      toast.success("Issue deleted successfully");
      setIssues(issues.filter(i => i._id !== issueToDelete));
    } catch(err) {
      console.error(err);
      toast.error('Failed to delete issue');
    } finally {
      setIssueToDelete(null);
    }
  };

  useEffect(() => {
    const fetchIssues = async () => {
      try {
        const res = await getAllIssues();
        const unwrapped = res.data.data || res.data;
        setIssues(unwrapped.issues || []);
      } catch (error) {
        console.error("Failed to load issues", error);
      } finally {
        setLoading(false);
      }
    };
    fetchIssues();
  }, []);

  const filtered = issues.filter((i) => {
    const matchesFilter = filter === "all" || i.status === filter;
    const matchesSearch = i.title?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          i.description?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  return (
    <>
      <Navbar />
      <div className="issue-page">
        <div className="issue-container">
          <div className="issue-header" style={{ flexDirection: 'column', gap: '15px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
              <h1>Issues</h1>
              <div className="issue-filter-tabs">
                {["all", "open", "closed"].map((f) => (
                  <button
                    key={f}
                    onClick={() => setFilter(f)}
                    className={filter === f ? "issue-filter active" : "issue-filter"}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
            <input
              type="text"
              placeholder="Search issues by title or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="issue-search-input"
            />
          </div>

          {loading ? (
            <>
              <Skeleton type="repo" />
              <Skeleton type="repo" />
            </>
          ) : filtered.length > 0 ? (
            filtered.map((issue) => (
              <div
                className="issue-card"
                key={issue._id}
                onClick={() => navigate(`/repo/${issue.repository?._id}/issue/${issue._id}`)}
              >
                <div className="issue-card-topline">
                  <span className={`status-badge ${issue.status}`}>
                    {issue.status === "open" ? "🟢 Open" : "🔴 Closed"}
                  </span>
                  <h3>{issue.title}</h3>
                  <button 
                    style={{ marginLeft: 'auto', background: 'transparent', border: '1px solid var(--danger)', color: 'var(--danger)', padding: '2px 8px', fontSize: '12px', borderRadius: '4px', cursor: 'pointer' }}
                    onClick={(e) => { e.stopPropagation(); setIssueToDelete(issue._id); }}
                  >
                    Delete
                  </button>
                </div>
                <p className="issue-card-meta">
                  {issue.repository?.name && `in ${issue.repository.name} · `}
                  by {issue.reporter?.username || issue.creator?.username || "unknown"}
                </p>
              </div>
            ))
          ) : (
            <div className="empty-box">No {filter !== "all" ? filter : ""} issues found.</div>
          )}
        </div>
      </div>
      {issueToDelete && (
        <div className="modal-overlay" onClick={() => setIssueToDelete(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Delete Issue</h2>
              <button className="close-btn" onClick={() => setIssueToDelete(null)}>×</button>
            </div>
            <div style={{ padding: '20px 0', color: 'var(--text-primary)' }}>
              Are you sure you want to delete this issue? This action cannot be undone.
            </div>
            <div className="modal-actions" style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}>
              <button type="button" className="btn-cancel" onClick={() => setIssueToDelete(null)}>Cancel</button>
              <button type="button" className="btn-submit danger" onClick={confirmDeleteIssue}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default IssueList;
