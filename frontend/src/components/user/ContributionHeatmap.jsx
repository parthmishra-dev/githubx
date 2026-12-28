// src/components/user/ContributionHeatmap.jsx
import React, { useEffect, useState } from "react";
import HeatMap from "@uiw/react-heat-map";
import "../../styles/heatmap.css";
import { getHeatmapData } from "../../api/auth.api";

const HeatMapProfile = ({ userId, refreshTrigger }) => {
  const [activityData, setActivityData] = useState([]);
  const containerRef = React.useRef(null);

  useEffect(() => {
    // Auto-scroll to the rightmost side (most recent dates)
    if (containerRef.current) {
      containerRef.current.scrollLeft = containerRef.current.scrollWidth;
    }
  }, [activityData]);

  useEffect(() => {
    if (!userId) return;
    
    const fetchHeatmap = async () => {
      try {
        const res = await getHeatmapData(userId);
        const payload = res.data?.data || res.data;
        if (payload?.heatmapData) {
          const formattedData = payload.heatmapData.map(d => ({
            ...d,
            date: d.date.replace(/-/g, '/'),
            count: Number(d.count)
          }));
          console.log("Heatmap data formatted: ", formattedData);
          setActivityData(formattedData);
        }
      } catch (e) {
        console.error("Failed to fetch heatmap data", e);
      }
    };

    fetchHeatmap();
    const interval = setInterval(fetchHeatmap, 5000);
    return () => clearInterval(interval);
  }, [userId, refreshTrigger]);

  return (
    <div className="heatmap-wrapper">
      <div className="heatmap-top">
        <h3>Contribution Activity</h3>
        <span>{activityData.length} days tracked</span>
      </div>

      <div className="heatmap-box" ref={containerRef}>
        <HeatMap
          value={activityData}
          startDate={new Date(new Date().setFullYear(new Date().getFullYear() - 1))}
          endDate={new Date()}
          rectSize={12}
          space={3}
          width="100%"
          style={{
            color: "#8b949e",
          }}
          legendCellSize={0}
          legendRender={() => <g></g>}
          rectRender={(props, data) => {
            if (!data.count || data.count === 0) {
              props.fill = "#161b22";
            } else if (data.count === 1) {
              props.fill = "#0e4429";
            } else if (data.count === 2) {
              props.fill = "#006d32";
            } else if (data.count >= 3 && data.count <= 4) {
              props.fill = "#26a641";
            } else {
              props.fill = "#39d353";
            }
            return <rect {...props} />;
          }}
        />
      </div>
    </div>
  );
};

export default HeatMapProfile;
