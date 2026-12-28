import React, { useState } from "react";
import { updateRepo, toggleVisibility, deleteRepo, archiveRepo, transferRepo } from "../../api/repo.api";
import { useNavigate } from "react-router-dom";
import toast from 'react-hot-toast';
import { confirmDialog } from '../../utils/confirmDialog';

const RepoSettingsTab = ({ repo, refreshRepo }) => {
  const navigate = useNavigate();
  const [name, setName] = useState(repo.name);
  const [description, setDescription] = useState(repo.description || "");
  const [visibility, setVisibility] = useState(repo.visibility);
  const [transferUsername, setTransferUsername] = useState("");
  const [loading, setLoading] = useState(false);

  const handleUpdate = async () => {
    setLoading(true);
    try {
      await updateRepo(repo._id, { name, description, visibility });
      toast.success("Repository updated successfully!");
      refreshRepo();
    } catch {
      toast.error("Failed to update repository.");
    }
    setLoading(false);
  };

  const handleToggleVisibility = async () => {
    setLoading(true);
    try {
      await toggleVisibility(repo._id);
      toast.success("Visibility toggled!");
      refreshRepo();
    } catch {
      toast.error("Failed to toggle visibility.");
    }
    setLoading(false);
  };

  const handleArchive = async () => {
    if (!await confirmDialog("Are you sure you want to archive this repository? This is read-only mode.")) return;
    setLoading(true);
    try {
      await archiveRepo(repo._id);
      toast.success("Repository archived!");
      refreshRepo();
    } catch {
      toast.error("Failed to archive repository.");
    }
    setLoading(false);
  };

  const handleTransfer = async () => {
    if (!transferUsername) return toast.error("Enter a username");
    if (!await confirmDialog(`Transfer ownership to ${transferUsername}?`)) return;
    setLoading(true);
    try {
      await transferRepo(repo._id, { newOwnerUsername: transferUsername });
      toast.success("Ownership transferred!");
      navigate("/");
    } catch {
      toast.error("Failed to transfer ownership.");
    }
    setLoading(false);
  };

  const handleDelete = async () => {
    if (!await confirmDialog(`Type repository name "${repo.name}" to delete:`)) return;
    setLoading(true);
    try {
      await deleteRepo(repo._id);
      toast.success("Repository deleted!");
      navigate("/");
    } catch {
      toast.error("Failed to delete repository.");
    }
    setLoading(false);
  };

  return (
    <div className="repo-section" style={{ padding: '24px', background: 'var(--bg-primary)' }}>
      <div className="section-header" style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '600', color: 'var(--text-primary)' }}>Repository Settings</h2>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', maxWidth: '680px' }}>
        
        {/* General Settings */}
        <div style={{ background: 'var(--surface-color)', padding: '24px', borderRadius: '12px', border: '1px solid var(--border-color)' }}>
          <h3 style={{ marginTop: 0, marginBottom: '20px', fontSize: '18px', fontWeight: '600' }}>General</h3>
          
          <div className="form-group" style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: 'var(--text-primary)' }}>Repository Name</label>
            <input 
              type="text" 
              className="premium-search" 
              value={name} 
              onChange={e => setName(e.target.value)} 
              style={{ width: '100%', background: 'var(--bg-color)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', padding: '10px 12px', borderRadius: '6px' }}
            />
          </div>

          <div className="form-group" style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: 'var(--text-primary)' }}>Description</label>
            <textarea 
              className="readme-editor" 
              value={description} 
              onChange={e => setDescription(e.target.value)} 
              style={{ width: '100%', minHeight: '100px', background: 'var(--bg-color)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', padding: '10px 12px', borderRadius: '6px' }}
            />
          </div>

          <div className="form-group" style={{ marginBottom: '24px' }}>
            <label style={{ display: 'block', marginBottom: '8px', fontSize: '14px', fontWeight: '500', color: 'var(--text-primary)' }}>Visibility</label>
            <select 
              className="premium-search" 
              value={visibility} 
              onChange={e => setVisibility(e.target.value)}
              style={{ width: '100%', background: 'var(--bg-color)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', padding: '10px 12px', borderRadius: '6px' }}
            >
              <option value="public">Public (Anyone on the internet can see this repository)</option>
              <option value="private">Private (You choose who can see and commit to this repository)</option>
            </select>
          </div>

          <button className="repo-action-btn" onClick={handleUpdate} disabled={loading} style={{ background: 'var(--success)', color: 'white', fontWeight: '600', padding: '8px 16px', border: 'none', borderRadius: '6px', cursor: 'pointer' }}>
            Save Changes
          </button>
        </div>

        {/* Danger Zone */}
        <div style={{ border: '1px solid #f85149', borderRadius: '12px', overflow: 'hidden' }}>
          <div style={{ padding: '24px', background: 'var(--surface-color)' }}>
            <h3 style={{ marginTop: 0, marginBottom: '20px', color: 'var(--danger)', fontSize: '18px', fontWeight: '600' }}>Danger Zone</h3>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: '16px', borderBottom: '1px solid var(--border-color)' }}>
              <div style={{ paddingRight: '16px' }}>
                <strong style={{ fontSize: '14px', color: 'var(--text-primary)' }}>Change repository visibility</strong>
                <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>This repository is currently {repo.visibility}.</p>
              </div>
              <button className="repo-action-btn" onClick={handleToggleVisibility} disabled={loading} style={{ color: 'var(--danger)', background: 'transparent', border: '1px solid var(--border-color)', whiteSpace: 'nowrap' }}>Change visibility</button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderBottom: '1px solid var(--border-color)' }}>
              <div style={{ paddingRight: '16px', width: '100%' }}>
                <strong style={{ fontSize: '14px', color: 'var(--text-primary)' }}>Transfer ownership</strong>
                <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>Transfer this repository to another user.</p>
                <div style={{ marginTop: '12px', display: 'flex', gap: '8px' }}>
                  <input 
                    type="text" 
                    placeholder="New owner username" 
                    className="premium-search" 
                    style={{ flex: 1, padding: '8px 12px', background: 'var(--bg-color)', border: '1px solid var(--border-color)', borderRadius: '6px', color: 'var(--text-primary)' }}
                    value={transferUsername}
                    onChange={e => setTransferUsername(e.target.value)}
                  />
                  <button className="repo-action-btn" onClick={handleTransfer} disabled={loading} style={{ color: 'var(--danger)', background: 'transparent', border: '1px solid var(--border-color)' }}>Transfer</button>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderBottom: '1px solid var(--border-color)' }}>
              <div style={{ paddingRight: '16px' }}>
                <strong style={{ fontSize: '14px', color: 'var(--text-primary)' }}>Archive this repository</strong>
                <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>Mark repository as read-only.</p>
              </div>
              <button className="repo-action-btn" onClick={handleArchive} disabled={loading || repo.isArchived} style={{ color: '#e3b341', background: 'transparent', border: '1px solid var(--border-color)' }}>Archive</button>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '16px' }}>
              <div style={{ paddingRight: '16px' }}>
                <strong style={{ fontSize: '14px', color: 'var(--text-primary)' }}>Delete this repository</strong>
                <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--text-secondary)' }}>Once you delete a repository, there is no going back.</p>
              </div>
              <button className="repo-action-btn" onClick={handleDelete} disabled={loading} style={{ color: 'var(--danger)', background: 'rgba(248, 81, 73, 0.1)', border: '1px solid rgba(248, 81, 73, 0.4)' }}>Delete repository</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RepoSettingsTab;
