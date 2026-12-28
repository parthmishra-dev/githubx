import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import Navbar from '../components/common/Navbar';
import { useParams, Link } from 'react-router-dom';
import {
  addOrganizationMember,
  getOrganizationById,
  getOrganizationMembers,
  removeOrganizationMember,
} from '../api/organization.api';
import '../styles/organization.css';
import { confirmDialog } from '../utils/confirmDialog';

const OrganizationMembers = () => {
  const { id } = useParams();
  const [org, setOrg] = useState(null);
  const [members, setMembers] = useState([]);
  const [inviteTarget, setInviteTarget] = useState('');
  const [loading, setLoading] = useState(true);
  const [inviting, setInviting] = useState(false);

  const loadMembers = async () => {
    setLoading(true);
    try {
      const [orgRes, memberRes] = await Promise.all([
        getOrganizationById(id),
        getOrganizationMembers(id),
      ]);
      setOrg((orgRes.data.data || orgRes.data).organization);
      setMembers((memberRes.data.data || memberRes.data).members || []);
    } catch (error) {
      console.error('Failed to load organization members', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMembers();
  }, [id]);

  const handleInvite = async (event) => {
    event.preventDefault();
    if (!inviteTarget.trim()) return;

    setInviting(true);
    try {
      const payload = inviteTarget.includes('@')
        ? { email: inviteTarget }
        : { targetUsername: inviteTarget };
      await addOrganizationMember(id, payload);
      setInviteTarget('');
      toast.success('Invitation created and sent!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to invite member');
    } finally {
      setInviting(false);
    }
  };

  const handleRemove = async (userId) => {
    if (!await confirmDialog('Remove this member from the organization?')) return;
    try {
      await removeOrganizationMember(id, userId);
      toast.success('Member removed');
      await loadMembers();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to remove member');
    }
  };

  if (loading) {
    return (
      <div className="modern-layout">
        <Navbar />
        <div className="loading-state" style={{ marginTop: '100px' }}>
          <div className="spinner"></div>
          <p>Loading members...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="modern-layout">
      <Navbar />
      <div className="org-dashboard">
        
        {/* Organization Header */}
        {org && (
          <div className="org-header-section">
            <div className="org-profile-header">
              <div className="org-avatar-large">
                {org.avatarUrl ? (
                  <img src={org.avatarUrl} alt={org.name} />
                ) : (
                  <div className="org-avatar-placeholder">
                    {org.name.substring(0, 2).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="org-info">
                <h1>{org.name}</h1>
                <p className="org-subtitle">{org.description || 'Enterprise Organization'}</p>
              </div>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="org-tabs">
          <Link to={`/orgs/${id}`} className="org-tab">Overview</Link>
          <Link to={`/orgs/${id}/repositories`} className="org-tab">Repositories</Link>
          <Link to={`/orgs/${id}/projects`} className="org-tab">Projects</Link>
          <Link to={`/orgs/${id}/members`} className="org-tab active">Members ({members.length})</Link>
          <Link to={`/orgs/${id}/settings`} className="org-tab">Settings</Link>
        </div>

        <div className="org-content-grid" style={{ marginTop: '24px' }}>
          <div className="org-main-column">
            <div className="modern-org-card" style={{ padding: 0 }}>
              <div className="card-top" style={{ padding: '24px 24px 16px', borderBottom: '1px solid #30363d' }}>
                <h3 className="card-title">Members</h3>
              </div>
              
              {members.length === 0 ? (
                <div className="empty-state" style={{ padding: '32px' }}>No members yet.</div>
              ) : (
                <div className="member-list" style={{ padding: '0 24px' }}>
                  {members.map((member) => {
                    const user = member.user || {};
                    return (
                      <div key={member._id} className="member-list-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderBottom: '1px solid #30363d' }}>
                        <div style={{ display: 'flex', alignItems: 'center' }}>
                          <div className="avatar-placeholder" style={{ width: 44, height: 44, borderRadius: '50%', background: 'linear-gradient(135deg, #1f6feb, #8a2be2)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', marginRight: 16, fontSize: '18px' }}>
                            {(user.username || 'U').substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: '16px' }}>{user.username}</div>
                            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: '4px' }}>{user.email}</div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <span className="status-badge" style={{ textTransform: 'capitalize', background: member.role === 'owner' ? 'rgba(88, 166, 255, 0.1)' : 'rgba(48, 54, 61, 0.5)' }}>
                            {member.role}
                          </span>
                          {member.role !== 'owner' && (
                            <button className="btn-cancel" onClick={() => handleRemove(user._id)} style={{ padding: '6px 12px', fontSize: '12px' }}>Remove</button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="org-sidebar">
            <div className="modern-org-card">
              <h3 className="card-title">Invite Member</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '16px' }}>Invite someone to join this organization.</p>
              <form onSubmit={handleInvite}>
                <div className="form-group" style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '8px' }}>Email or Username</label>
                  <input 
                    value={inviteTarget} 
                    onChange={(e) => setInviteTarget(e.target.value)} 
                    placeholder="e.g., developer@test.com" 
                    required
                    style={{ width: '100%', padding: '8px 12px', background: 'var(--bg-primary)', border: '1px solid #30363d', borderRadius: '6px', color: 'var(--text-primary)' }}
                  />
                </div>
                <button className="btn-submit" disabled={inviting || !inviteTarget.trim()} style={{ width: '100%' }}>
                  {inviting ? 'Inviting...' : 'Send Invitation'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrganizationMembers;
