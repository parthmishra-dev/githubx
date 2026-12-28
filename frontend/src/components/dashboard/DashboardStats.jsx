import React, { useEffect, useState } from "react";
import apiClient from "../../api/apiClient";

export default function DashboardStats() {
  const [stats, setStats] = useState({
    repos: 0,
    publicRepos: 0,
    privateRepos: 0,
    stars: 0,
    issues: 0,
    pullRequests: 0,
  });
  const [loading, setLoading] = useState(true);
  const userId = localStorage.getItem("userId");

  useEffect(() => {
    if (!userId) return;

    Promise.allSettled([
      apiClient.get(`/api/repos/user/${userId}`),
      apiClient.get(`/api/issues/user`),
    ])
      .then(([repoRes, issueRes]) => {
        const repos =
          repoRes.status === "fulfilled"
            ? (repoRes.value.data?.data || repoRes.value.data)?.repositories || []
            : [];
        const issues =
          issueRes.status === "fulfilled"
            ? (issueRes.value.data?.data || issueRes.value.data)?.issues || []
            : [];

        const totalStars = repos.reduce(
          (sum, r) => sum + (r.stars?.length || 0),
          0
        );

        setStats({
          repos: repos.length,
          publicRepos: repos.filter((r) => r.visibility === "public").length,
          privateRepos: repos.filter((r) => r.visibility === "private").length,
          stars: totalStars,
          issues: issues.length,
          pullRequests: 0,
        });
      })
      .finally(() => setLoading(false));
  }, [userId]);

  const statItems = [
    { label: "Repositories", value: stats.repos, icon: "📦", color: "#93c5fd" },
    { label: "Public", value: stats.publicRepos, icon: "🌍", color: "#4ade80" },
    { label: "Private", value: stats.privateRepos, icon: "🔒", color: "#f87171" },
    { label: "Stars", value: stats.stars, icon: "⭐", color: "#fbbf24" },
  ];

  if (loading) {
    return (
      <div className="stats-grid">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="stat-card skeleton-card" style={{ height: 80 }} />
        ))}
      </div>
    );
  }

  return (
    <div className="stats-grid">
      {statItems.map((item) => (
        <div key={item.label} className="stat-card">
          <h4 style={{ color: item.color }}>{item.value}</h4>
          <p>
            {item.icon} {item.label}
          </p>
        </div>
      ))}
    </div>
  );
}
