import React from "react";
import { useNavigate } from "react-router-dom";

export default function QuickActions() {
  const navigate = useNavigate();

  const actions = [
    {
      label: "New Repository",
      icon: "➕",
      path: "/create",
      color: "#4ade80",
    },
    {
      label: "Your Projects",
      icon: "📋",
      path: "/projects",
      color: "#93c5fd",
    },
    {
      label: "Organizations",
      icon: "🏢",
      path: "/orgs",
      color: "#a78bfa",
    },
    {
      label: "Teams",
      icon: "👥",
      path: "/teams",
      color: "#fbbf24",
    },
  ];

  return (
    <div className="dashboard-section">
      <h3 className="section-title">Quick Actions</h3>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 8,
        }}
      >
        {actions.map((a) => (
          <button
            key={a.label}
            onClick={() => navigate(a.path)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 14px",
              borderRadius: 10,
              border: "1px solid rgba(255,255,255,0.06)",
              background: "rgba(255,255,255,0.03)",
              color: "var(--text-primary, #e2e8f0)",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 500,
              transition: "all 0.2s",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.08)";
              e.currentTarget.style.borderColor = a.color;
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "rgba(255,255,255,0.03)";
              e.currentTarget.style.borderColor = "rgba(255,255,255,0.06)";
            }}
          >
            <span style={{ fontSize: 16 }}>{a.icon}</span>
            {a.label}
          </button>
        ))}
      </div>
    </div>
  );
}
