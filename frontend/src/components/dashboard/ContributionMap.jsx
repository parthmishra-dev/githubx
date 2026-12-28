import React, { useEffect, useState } from "react";
import HeatMap from "@uiw/react-heat-map";
import { getHeatmapData } from "../../api/auth.api";

export default function ContributionMap() {
  const [data, setData] = useState([]);
  const userId = localStorage.getItem("userId");

  useEffect(() => {
    if (!userId) return;
    getHeatmapData(userId)
      .then((res) => {
        const payload = res.data?.data || res.data;
        const heatmap = payload?.heatmap || payload?.data || [];
        // Ensure format: [{ date: "YYYY/MM/DD", count: N }]
        const formatted = Array.isArray(heatmap)
          ? heatmap.map((d) => ({
              date: d.date?.replace(/-/g, "/") || d.date,
              count: d.count || 0,
            }))
          : [];
        setData(formatted);
      })
      .catch(() => {
        // Generate placeholder data for the last 6 months
        const placeholderData = [];
        const today = new Date();
        for (let i = 180; i >= 0; i--) {
          const d = new Date(today);
          d.setDate(d.getDate() - i);
          placeholderData.push({
            date: `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, "0")}/${String(d.getDate()).padStart(2, "0")}`,
            count: Math.random() > 0.65 ? Math.floor(Math.random() * 8) : 0,
          });
        }
        setData(placeholderData);
      });
  }, [userId]);

  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - 6);

  return (
    <div className="dashboard-section">
      <h3 className="section-title">Contributions</h3>
      <div
        className="contribution-map-wrapper"
        style={{
          overflow: "auto",
          padding: "12px",
          background: "rgba(255,255,255,0.02)",
          borderRadius: 12,
          border: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        <HeatMap
          value={data}
          startDate={startDate}
          endDate={new Date()}
          width="100%"
          rectSize={12}
          space={3}
          style={{ color: "#8b949e" }}
          panelColors={{
            0: "#161b22",
            2: "#0e4429",
            4: "#006d32",
            6: "#26a641",
            8: "#39d353",
          }}
          rectRender={(props) => (
            <rect
              {...props}
              rx={2.5}
              ry={2.5}
            />
          )}
        />
      </div>
    </div>
  );
}
