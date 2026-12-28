import React, { useEffect, useState } from "react";
import apiClient from "../../api/apiClient";

export default function ActivityFeed() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [now, setNow] = useState(0);

  useEffect(() => {
    setNow(Date.now());
    const intervalId = setInterval(() => setNow(Date.now()), 60000);

    apiClient
      .get("/api/activity")
      .then((res) => {
        const payload = res.data?.data || res.data;
        setActivities(payload?.activities || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));

    return () => clearInterval(intervalId);
  }, []);

  const getIcon = (type) => {
    const icons = {
      SIGNUP: "🎉",
      LOGIN: "🔑",
      REPO_CREATED: "🚀",
      ISSUE_CREATED: "🐞",
      STARRED_REPO: "⭐",
      FOLLOWED_USER: "👤",
      UNFOLLOWED_USER: "👋",
      PR_CREATED: "🔀",
      COMMIT_CREATED: "💾",
    };
    return icons[type] || "⚡";
  };

  const formatAction = (a) => {
    const actor = a.user?.username || "You";
    const map = {
      SIGNUP: `${actor} joined GitHubX`,
      LOGIN: `${actor} signed in`,
      REPO_CREATED: `${actor} created ${a.metadata?.repoName || "a repository"}`,
      ISSUE_CREATED: `${actor} opened an issue`,
      STARRED_REPO: `${actor} starred ${a.metadata?.repoName || "a repository"}`,
      FOLLOWED_USER: `${actor} followed ${a.metadata?.targetUsername || "a user"}`,
      UNFOLLOWED_USER: `${actor} unfollowed a user`,
      PR_CREATED: `${actor} opened a pull request`,
      COMMIT_CREATED: `${actor} pushed a commit`,
    };
    return map[a.actionType] || `${actor} performed an action`;
  };

  const timeAgo = (date) => {
    const seconds = Math.floor((now - new Date(date)) / 1000);
    if (seconds < 60) return "just now";
    if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
    return `${Math.floor(seconds / 86400)}d ago`;
  };

  if (loading) {
    return (
      <div className="dashboard-section">
        <h3 className="section-title">Activity Feed</h3>
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton-card" style={{ height: 36, marginBottom: 8 }} />
        ))}
      </div>
    );
  }

  return (
    <div className="dashboard-section">
      <h3 className="section-title">Activity Feed</h3>
      {activities.length === 0 ? (
        <p style={{ color: "var(--text-muted)", fontSize: 14 }}>
          No recent activity.
        </p>
      ) : (
        <div className="activity-feed-list">
          {activities.slice(0, 15).map((a) => (
            <div
              key={a._id}
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: 10,
                padding: "8px 0",
                borderBottom: "1px solid rgba(255,255,255,0.04)",
              }}
            >
              <span style={{ fontSize: 16, marginTop: 2 }}>
                {getIcon(a.actionType)}
              </span>
              <div style={{ flex: 1 }}>
                <p
                  style={{
                    margin: 0,
                    fontSize: 13,
                    color: "var(--text-primary, #e2e8f0)",
                    lineHeight: 1.5,
                  }}
                >
                  {formatAction(a)}
                </p>
                <span
                  style={{
                    fontSize: 11,
                    color: "var(--text-muted, rgba(148,163,184,0.6))",
                  }}
                >
                  {timeAgo(a.createdAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
