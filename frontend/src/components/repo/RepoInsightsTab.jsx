// src/components/repo/RepoInsightsTab.jsx
import React from "react";
import "../../styles/pullRequest.css";

const RepoInsightsTab = ({ repo, commits, branches }) => {
  const stats = [
    { label: "Total Commits", value: commits?.length || 0, icon: "📝" },
    { label: "Branches", value: branches?.length || 0, icon: "🌿" },
    { label: "Stars", value: repo?.stars?.length || 0, icon: "⭐" },
    { label: "Forks", value: repo?.forks || 0, icon: "🍴" },
    { label: "Open Issues", value: repo?.issues?.length || 0, icon: "🐛" },
  ];

  const recentCommits = (commits || []).slice(0, 10);

  return (
    <div className="repo-section" style={{ padding: '24px', background: 'var(--bg-primary)' }}>
      <div className="section-header" style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '600', color: 'var(--text-primary)' }}>Repository Insights</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', marginTop: '4px' }}>Key metrics and recent activity at a glance.</p>
      </div>

      {/* Stats Grid */}
      <div className="insights-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        {stats.map((stat) => (
          <div key={stat.label} className="insight-card" style={{ 
            background: 'var(--surface-color)', 
            padding: '24px', 
            borderRadius: '12px', 
            border: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'transform 0.2s ease',
            cursor: 'default'
          }}>
            <span className="insight-icon" style={{ fontSize: '28px', marginBottom: '12px' }}>{stat.icon}</span>
            <span className="insight-number" style={{ fontSize: '32px', fontWeight: '700', color: 'var(--text-primary)', lineHeight: '1' }}>{stat.value}</span>
            <span className="insight-label" style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '8px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{stat.label}</span>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px', marginTop: '32px' }}>
        {/* Recent Commits */}
        {recentCommits.length > 0 && (
          <div style={{ background: 'var(--surface-color)', padding: '24px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>📝</span> Recent Commits
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {recentCommits.map((commit, i) => (
                <div key={commit._id || i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', background: 'var(--bg-color)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', overflow: 'hidden' }}>
                    <span style={{ fontSize: '14px', fontWeight: '500', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {commit.message || "No message"}
                    </span>
                    <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                      {commit.createdAt ? new Date(commit.createdAt).toLocaleDateString() : ""}
                    </span>
                  </div>
                  <span style={{ fontSize: '12px', fontFamily: 'monospace', background: 'var(--border-color)', padding: '4px 8px', borderRadius: '4px', color: 'var(--text-secondary)' }}>
                    {(commit.commitHash || commit.hash || "").slice(0, 7)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Branches */}
        {branches?.length > 0 && (
          <div style={{ background: 'var(--surface-color)', padding: '24px', borderRadius: '12px', border: '1px solid var(--border-color)', alignSelf: 'start' }}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span>🌿</span> Active Branches
            </h3>
            <div style={{ display: 'flex', flexWrap: "wrap", gap: '8px' }}>
              {branches.map((branch) => (
                <span key={branch._id || branch.name} style={{ 
                  fontSize: '13px', 
                  padding: '6px 12px', 
                  background: 'var(--bg-color)', 
                  border: '1px solid var(--border-color)', 
                  borderRadius: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: 'var(--text-primary)'
                }}>
                  <span style={{ color: 'var(--primary)' }}>•</span> {branch.name}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RepoInsightsTab;
