// src/components/repo/RepoPullRequestsTab.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getPullRequests } from "../../api/pullRequest.api";
import "../../styles/pullRequest.css";

const RepoPullRequestsTab = ({ repoId }) => {
  const navigate = useNavigate();
  const [pullRequests, setPullRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    const fetchPRs = async () => {
      try {
        const res = await getPullRequests(repoId);
        const payload = res.data?.data || res.data;
        setPullRequests(payload.pullRequests || payload || []);
      } catch (error) {
        console.error("Failed to load pull requests", error);
      } finally {
        setLoading(false);
      }
    };
    if (repoId) fetchPRs();
  }, [repoId]);

  const filtered = pullRequests.filter(
    (pr) => filter === "ALL" || pr.status === filter
  );

  const statusEmoji = (status) => {
    switch (status) {
      case "OPEN":     return "🟢";
      case "MERGED":   return "🟣";
      case "CLOSED":   return "🔴";
      case "APPROVED": return "✅";
      case "CHANGES_REQUESTED": return "⚠️";
      default:         return "⚪";
    }
  };

  return (
    <div className="pr-container">
      <div className="pr-header">
        <h1>Pull Requests</h1>
        <div className="pr-filter-tabs">
          {["ALL", "OPEN", "CLOSED", "MERGED"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={filter === f ? "pr-filter active" : "pr-filter"}
            >
              {f.charAt(0) + f.slice(1).toLowerCase()}
            </button>
          ))}
          <button
            className="repo-action-btn"
            onClick={() => navigate(`/repo/${repoId}/pull-requests/create`)}
          >
            + New Pull Request
          </button>
        </div>
      </div>

      {loading ? (
        <div className="empty-box">Loading pull requests…</div>
      ) : filtered.length > 0 ? (
        filtered.map((pr) => (
          <div
            className="pr-card"
            key={pr._id}
            onClick={() => navigate(`/repo/${repoId}/pull-request/${pr._id}`)}
          >
            <div className="pr-card-topline">
              <span className={`pr-status-badge ${pr.status}`}>
                {statusEmoji(pr.status)} {pr.status}
              </span>
              <h3>{pr.title}</h3>
            </div>
            <p className="pr-card-meta">
              by {pr.author?.username || "unknown"} ·{" "}
              <span className="pr-branch-tag">{pr.sourceBranch}</span>
              {" → "}
              <span className="pr-branch-tag">{pr.targetBranch}</span>
              {" · "}
              {new Date(pr.createdAt).toLocaleDateString()}
            </p>
          </div>
        ))
      ) : (
        <div className="empty-box">
          No {filter !== "ALL" ? filter.toLowerCase() : ""} pull requests found.
        </div>
      )}
    </div>
  );
};

export default RepoPullRequestsTab;
