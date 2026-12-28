import React, { useState } from 'react';
import { addProjectCardComment, updateProjectCard, deleteProjectCard } from '../../api/project.api';
import toast from 'react-hot-toast';
import { confirmDialog } from '../../utils/confirmDialog';

const CardModal = ({ issue, onClose, onUpdated }) => {
  const [comment, setComment] = useState('');
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(issue.title || '');
  const [editDesc, setEditDesc] = useState(issue.description || '');

  if (!issue) return null;

  const assigneeText = issue.assignees?.length
    ? issue.assignees.map((user) => user.username || user.email).join(', ')
    : issue.assignee || 'None';

  const handleAddComment = async (event) => {
    event.preventDefault();
    if (!comment.trim()) return;

    setSaving(true);
    try {
      await addProjectCardComment(issue._id || issue.id, { text: comment });
      setComment('');
      if (onUpdated) onUpdated();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to add comment');
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateProjectCard(issue._id || issue.id, { title: editTitle, description: editDesc });
      setIsEditing(false);
      if (onUpdated) onUpdated();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update card');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!await confirmDialog('Are you sure you want to delete this card?')) return;
    setSaving(true);
    try {
      await deleteProjectCard(issue._id || issue.id);
      onClose();
      if (onUpdated) onUpdated();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete card');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxHeight: '90vh', overflowY: 'auto' }}>
        <div className="modal-header">
          {isEditing ? (
            <input 
              className="modern-input" 
              value={editTitle} 
              onChange={e => setEditTitle(e.target.value)} 
              style={{ width: '100%', fontSize: '20px', fontWeight: 'bold' }} 
            />
          ) : (
            <h2 style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
              <span>{issue.title} <span style={{color: '#586069', fontSize: '16px'}}>#{String(issue.id || issue._id).slice(-6)}</span></span>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button className="btn-cancel" onClick={() => setIsEditing(true)}>Edit</button>
                <button className="btn-cancel" style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }} onClick={handleDelete}>Delete</button>
              </div>
            </h2>
          )}
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        <div style={{ margin: '16px 0', fontSize: '14px' }}>
          <strong>Status:</strong> {issue.status}
        </div>
        <div style={{ margin: '16px 0', fontSize: '14px' }}>
          <strong>Assignee:</strong> {assigneeText}
        </div>
        
        <div style={{ margin: '16px 0' }}>
          <strong>Description:</strong>
          {isEditing ? (
            <textarea
              className="modern-input"
              rows="4"
              value={editDesc}
              onChange={e => setEditDesc(e.target.value)}
              style={{ width: '100%', marginTop: '8px' }}
            />
          ) : (
            <p style={{ background: 'rgba(22, 27, 34, 0.5)', padding: '12px', borderRadius: '6px', border: '1px solid #30363d', marginTop: '8px' }}>
              {issue.description || 'No description provided.'}
            </p>
          )}
        </div>

        {isEditing && (
          <div className="modal-actions">
            <button className="btn-cancel" onClick={() => setIsEditing(false)}>Cancel</button>
            <button className="btn-submit" onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
          </div>
        )}

        {!isEditing && (
          <>
            <div style={{ margin: '24px 0 16px 0' }}>
              <strong>Comments:</strong>
              {(issue.comments || []).length === 0 ? (
                <p style={{ color: '#586069', fontSize: '14px', marginTop: '8px' }}>No comments yet.</p>
              ) : (
                issue.comments.map((item) => (
                  <div key={item._id || item.createdAt} style={{ background: 'rgba(22, 27, 34, 0.5)', padding: '12px', borderRadius: '6px', marginTop: '8px', border: '1px solid #30363d' }}>
                    <div style={{ fontSize: '12px', color: 'var(--primary)', marginBottom: '4px' }}>{item.author?.username || 'User'}</div>
                    <div style={{ fontSize: '14px' }}>{item.text}</div>
                  </div>
                ))
              )}
              <form onSubmit={handleAddComment} style={{ marginTop: '16px' }}>
                <textarea
                  className="modern-input"
                  rows="3"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Add a comment..."
                  style={{ width: '100%' }}
                />
                <button className="btn-submit" disabled={saving || !comment.trim()} style={{ marginTop: '8px' }}>
                  {saving ? 'Posting...' : 'Comment'}
                </button>
              </form>
            </div>
            
            <div style={{ margin: '24px 0 16px 0' }}>
              <strong>Activity History:</strong>
              {(issue.activity || []).length === 0 ? (
                <p style={{ color: '#586069', fontSize: '14px', marginTop: '8px' }}>No activity yet.</p>
              ) : (
                <div style={{ marginTop: '8px', padding: '12px', background: 'rgba(13, 17, 23, 0.5)', borderRadius: '6px', border: '1px solid #30363d' }}>
                  {issue.activity.map((item, index) => (
                    <div key={item._id || index} style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '4px 0' }}>
                      <span style={{ color: 'var(--text-primary)' }}>{item.actor?.username || 'System'}</span> {item.action}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default CardModal;
