// src/components/user/ActivityTimeline.jsx
import React, { useEffect, useState } from "react";
import apiClient from "../../api/apiClient";
import "../../styles/profile.css"; // Ensure you have some styling for this or add inline styles

export default function ActivityTimeline({ userId }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;

    const fetchActivities = async () => {
      try {
        const res = await apiClient.get(`/api/activity?userId=${userId}`);
        const payload = res.data?.data || res.data;
        setActivities(payload.activities || []);
      } catch (e) {
        console.error("Failed to load activities", e);
      } finally {
        setLoading(false);
      }
    };

    fetchActivities();
    const interval = setInterval(fetchActivities, 5000); // refresh every 5s like the heatmap
    return () => clearInterval(interval);
  }, [userId]);

  const getActivityText = (act) => {
    switch (act.actionType) {
      case "REPO_CREATED":
        return `created a repository ${act.metadata?.repoName || ""}`;
      case "ISSUE_CREATED":
        return `opened an issue in ${act.targetRepo?.name || "a repository"}`;
      case "STARRED_REPO":
        return `starred ${act.targetRepo?.name || "a repository"}`;
      case "FOLLOWED_USER":
        return `started following ${act.metadata?.targetUsername || act.targetUser?.username || "a user"}`;
      case "UNFOLLOWED_USER":
        return `stopped following ${act.targetUser?.username || "a user"}`;
      case "LOGIN":
        return `logged in`;
      case "SIGNUP":
        return `created an account`;
      default:
        return `performed an action (${act.actionType})`;
    }
  };

  if (loading) return <div className="activity-timeline-loading">Loading activity...</div>;

  return (
    <div className="activity-timeline">
      <h3>Recent Activity</h3>
      {activities.length > 0 ? (
        <ul className="timeline-list">
          {activities.map((act) => (
            <li key={act._id} className="timeline-item">
              <span className="timeline-date">{new Date(act.createdAt).toLocaleDateString()}</span>
              <span className="timeline-text">
                <strong>{act.user?.username || "User"}</strong> {getActivityText(act)}
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="empty-text">No recent activity found.</p>
      )}
    </div>
  );
}
