import React from 'react';
import '../../styles/project.css';

const ProjectAnalytics = ({ metrics, columns = [] }) => {
  return (
    <div className="project-analytics-container">
      {columns.length > 0 ? (
        columns.map((column) => (
          <div className="analytics-stat-card glass-panel" key={column._id || column.id}>
            <div className="analytics-label">{column.name || column.title}</div>
            <div className="analytics-value">{(column.cards || column.issues || []).length}</div>
          </div>
        ))
      ) : (
        <>
          <div className="analytics-stat-card glass-panel">
            <div className="analytics-label">Total Issues</div>
            <div className="analytics-value">{metrics.total}</div>
          </div>
          <div className="analytics-stat-card glass-panel">
            <div className="analytics-label">In Progress</div>
            <div className="analytics-value" style={{ color: '#dbab09' }}>{metrics.inProgress}</div>
          </div>
          <div className="analytics-stat-card glass-panel">
            <div className="analytics-label">Done</div>
            <div className="analytics-value" style={{ color: '#2ea44f' }}>{metrics.done}</div>
          </div>
        </>
      )}
    </div>
  );
};

export default ProjectAnalytics;
