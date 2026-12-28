import React from 'react';

/* eslint-disable react-hooks/refs */
const ProjectCard = ({ issue, onClick, provided }) => {
  const assigneeText = issue.assignees?.length
    ? issue.assignees.map((user) => user.username || user.email).join(", ")
    : issue.assignee || "Unassigned";

  return (
    <div 
      className="project-card" 
      onClick={() => onClick(issue)}
      ref={provided.innerRef}
      {...provided.draggableProps}
      {...provided.dragHandleProps}
    >
      <div className="project-card-title">{issue.title}</div>
      <div className="project-card-meta">
        <span style={{ color: 'var(--text-muted)' }}>#{String(issue.id || issue._id).slice(-6)}</span>
        <span className="card-assignee" title={assigneeText}>
          {assigneeText === "Unassigned" ? "?" : assigneeText.charAt(0).toUpperCase()}
        </span>
      </div>
      {issue.labels?.length > 0 && (
        <div className="project-card-meta" style={{ justifyContent: 'flex-start', gap: '4px', marginTop: '8px' }}>
          {issue.labels.slice(0, 3).map((label) => (
            <span key={label} style={{ background: 'rgba(46, 160, 67, 0.2)', color: '#3fb950', padding: '2px 6px', borderRadius: '10px', fontSize: '10px' }}>
              {label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default ProjectCard;
