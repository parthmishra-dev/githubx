import React, { useEffect, useState } from "react";
import apiClient from "../../api/apiClient";
import { useNavigate } from "react-router-dom";

export default function RecentRepositories() {
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");

  useEffect(() => {
    if (!userId) return;
    apiClient
      .get(`/api/repos/user/${userId}`)
      .then((res) => {
        const payload = res.data?.data || res.data;
        setRepos((payload?.repositories || []).slice(0, 5));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) {
    return (
      <div className="dashboard-section">
        <h3 className="section-title">Recent Repositories</h3>
        <div className="skeleton-list">
          {[1, 2, 3].map((i) => (
            <div key={i} className="skeleton-card" style={{ height: 48 }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-section">
      <h3 className="section-title">Recent Repositories</h3>
      {repos.length === 0 ? (
        <p style={{ color: "var(--text-muted)", fontSize: 14 }}>
          No repositories yet.
        </p>
      ) : (
        <div className="recent-repo-list">
          {repos.map((repo) => (
            <div
              key={repo._id}
              className="recent-repo-item"
              onClick={() => navigate(`/repo/${repo._id}`)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 14px",
                borderRadius: 10,
                cursor: "pointer",
                transition: "background 0.2s",
                background: "rgba(255,255,255,0.03)",
              }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "rgba(255,255,255,0.07)")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background = "rgba(255,255,255,0.03)")
              }
            >
              <span style={{ fontSize: 16 }}>📦</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    color: "#93c5fd",
                    fontWeight: 600,
                    fontSize: 14,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {repo.name}
                </div>
                <div
                  style={{
                    color: "var(--text-muted)",
                    fontSize: 12,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {repo.description || "No description"}
                </div>
              </div>
              <span
                style={{
                  fontSize: 11,
                  padding: "2px 8px",
                  borderRadius: 12,
                  background:
                    repo.visibility === "private"
                      ? "rgba(239,68,68,0.15)"
                      : "rgba(34,197,94,0.15)",
                  color:
                    repo.visibility === "private" ? "#f87171" : "#4ade80",
                }}
              >
                {repo.visibility === "private" ? "Private" : "Public"}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
