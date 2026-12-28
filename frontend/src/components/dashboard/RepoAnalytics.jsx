import React, { useEffect, useState } from "react";
import apiClient from "../../api/apiClient";

export default function RepoAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const userId = localStorage.getItem("userId");

  useEffect(() => {
    if (!userId) return;
    apiClient
      .get(`/api/repos/user/${userId}`)
      .then((res) => {
        const payload = res.data?.data || res.data;
        const repos = payload?.repositories || [];

        const totalStars = repos.reduce((s, r) => s + (r.stars?.length || 0), 0);
        const totalForks = repos.reduce((s, r) => s + (r.forks || 0), 0);
        const totalIssues = repos.reduce((s, r) => s + (r.issues?.length || 0), 0);
        const languages = {};
        repos.forEach((r) => {
          const lang = r.language || "Unknown";
          languages[lang] = (languages[lang] || 0) + 1;
        });

        setAnalytics({
          totalRepos: repos.length,
          totalStars,
          totalForks,
          totalIssues,
          topLanguages: Object.entries(languages)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5),
        });
      })
      .catch(() => {
        setAnalytics({
          totalRepos: 0,
          totalStars: 0,
          totalForks: 0,
          totalIssues: 0,
          topLanguages: [],
        });
      })
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading || !analytics) {
    return (
      <div className="dashboard-section">
        <h3 className="section-title">Repository Analytics</h3>
        <div className="skeleton-card" style={{ height: 120 }} />
      </div>
    );
  }

  const metricItems = [
    { label: "Total Stars", value: analytics.totalStars, icon: "⭐" },
    { label: "Total Forks", value: analytics.totalForks, icon: "🍴" },
    { label: "Open Issues", value: analytics.totalIssues, icon: "🐞" },
  ];

  return (
    <div className="dashboard-section">
      <h3 className="section-title">Repository Analytics</h3>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 8,
          marginBottom: 12,
        }}
      >
        {metricItems.map((m) => (
          <div
            key={m.label}
            style={{
              textAlign: "center",
              padding: "12px 8px",
              borderRadius: 10,
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.05)",
            }}
          >
            <div style={{ fontSize: 20 }}>{m.icon}</div>
            <div
              style={{
                fontSize: 18,
                fontWeight: 700,
                color: "#93c5fd",
                marginTop: 4,
              }}
            >
              {m.value}
            </div>
            <div
              style={{
                fontSize: 11,
                color: "var(--text-muted)",
                marginTop: 2,
              }}
            >
              {m.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
