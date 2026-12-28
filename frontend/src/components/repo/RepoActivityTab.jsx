import React, { useState, useEffect } from "react";
import { getRepositoryActivity } from "../../api/activity.api";
import { formatDistanceToNow } from "date-fns";

const RepoActivityTab = ({ repoId }) => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchActivity = async () => {
    try {
      const data = await getRepositoryActivity(repoId);
      if (data.success) {
        setActivities(data.data?.activities || data.activities || []);
      }
    } catch (error) {
      console.error("Failed to fetch activity", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivity();
  }, [repoId]);

  if (loading) {
    return <div className="loading-state">Loading activity...</div>;
  }

  if (activities.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📈</div>
        <h3>No activity yet</h3>
        <p>This repository doesn't have any recorded activity.</p>
      </div>
    );
  }

  return (
    <div className="repo-section">
      <div className="section-header">
        <h2>Activity Feed</h2>
      </div>

      <div className="activity-timeline" style={{ display: 'flex', flexDirection: 'column', gap: '16px', padding: '16px 0' }}>
        {activities.map((activity) => (
          <div key={activity._id} className="activity-item" style={{ display: 'flex', gap: '16px', alignItems: 'flex-start', padding: '16px', background: 'var(--surface-color)', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
            <img 
              src={activity.user?.avatar || "https://github.githubassets.com/images/modules/logos_page/GitHub-Mark.png"} 
              alt="avatar" 
              style={{ width: '40px', height: '40px', borderRadius: '50%' }}
            />
            <div style={{ flex: 1 }}>
              <p style={{ margin: '0 0 4px 0', fontSize: '15px' }}>
                <strong>{activity.user?.username || 'Unknown'}</strong> {formatAction(activity.actionType)}
              </p>
              {activity.metadata && (
                <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '8px', background: 'var(--bg-color)', padding: '8px', borderRadius: '6px' }}>
                  <pre style={{ margin: 0, fontFamily: 'monospace' }}>{JSON.stringify(activity.metadata, null, 2)}</pre>
                </div>
              )}
              <small style={{ color: 'var(--text-secondary)', display: 'block', marginTop: '8px' }}>
                {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
              </small>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const formatAction = (actionType) => {
  switch (actionType) {
    case "REPO_CREATED": return "created this repository";
    case "REPO_UPDATED": return "updated repository settings";
    case "REPO_DELETED": return "deleted the repository";
    case "REPO_ARCHIVED": return "archived the repository";
    case "BRANCH_CREATED": return "created a new branch";
    case "COMMIT_PUSHED": return "pushed commits";
    case "FILE_CREATED": return "created a file";
    case "FILE_EDITED": return "edited a file";
    case "FILE_DELETED": return "deleted a file";
    case "PULL_REQUEST_CREATED": return "opened a pull request";
    case "PULL_REQUEST_MERGED": return "merged a pull request";
    case "ISSUE_CREATED": return "opened an issue";
    case "ISSUE_CLOSED": return "closed an issue";
    default: return actionType.replace(/_/g, " ").toLowerCase();
  }
};

export default RepoActivityTab;
