import React, { useState, useEffect } from 'react';
import Navbar from '../components/common/Navbar';
import { useNavigate } from 'react-router-dom';
import {
  acceptOrganizationInvitation,
  createOrganization,
  deleteOrganization,
  getAllOrganizations,
  getPendingInvitations,
  rejectOrganizationInvitation,
} from '../api/organization.api';
import '../styles/organization.css';
import toast from 'react-hot-toast';
import { confirmDialog } from '../utils/confirmDialog';

const Organizations = () => {
  const navigate = useNavigate();
  const [orgs, setOrgs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [invitations, setInvitations] = useState([]);
  
  // New Org Form
  const [newOrgName, setNewOrgName] = useState('');
  const [newOrgDesc, setNewOrgDesc] = useState('');
  const [newOrgEmail, setNewOrgEmail] = useState('');

  const loadOrganizations = async () => {
    setIsLoading(true);
    try {
      const res = await getAllOrganizations();
      if (res.data.success) {
        const payload = res.data.data || res.data;
        const orgsData = payload.organizations || [];
        setOrgs(orgsData);
      }

      const inviteRes = await getPendingInvitations();
      if (inviteRes.data.success) {
        const payload = inviteRes.data.data || inviteRes.data;
        setInvitations(payload.invitations || []);
      }
    } catch (error) {
      console.error("Failed to load organizations", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrganizations();
  }, []);

  const handleInvitation = async (invitationId, action) => {
    try {
      if (action === 'accept') {
        await acceptOrganizationInvitation(invitationId);
      } else {
        await rejectOrganizationInvitation(invitationId);
      }
      await loadOrganizations();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update invitation');
    }
  };

  const handleCreateOrg = async (e) => {
    e.preventDefault();
    if (!newOrgName.trim()) return;
    
    try {
      const res = await createOrganization({ 
        name: newOrgName, 
        description: newOrgDesc,
        email: newOrgEmail || undefined
      });
      if (res.data.success) {
        const payload = res.data.data || res.data;
        setIsModalOpen(false);
        setNewOrgName('');
        setNewOrgDesc('');
        setNewOrgEmail('');
        navigate(`/orgs/${payload.organization._id || payload.organization.id}`);
      }
    } catch (error) {
      console.error("Failed to create organization", error);
      toast.error("Failed to create organization. Please try again.");
    }
  };

  return (
    <div className="modern-layout">
      <Navbar />
      <div className="org-dashboard">
        <div className="dashboard-header">
          <div>
            <h1>Organizations</h1>
            <p className="subtitle">Manage your enterprise organizations and teams</p>
          </div>
          <button className="btn-create" onClick={() => setIsModalOpen(true)}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M8 3.33331V12.6666" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M3.3335 8H12.6668" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            New Organization
          </button>
        </div>

        {invitations.length > 0 && (
          <div style={{ marginBottom: '32px' }}>
            <h3 style={{ fontSize: '18px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '16px' }}>Pending Invitations</h3>
            {invitations.map((invitation) => (
              <div key={invitation._id} className="org-invitation-alert">
                <div>
                  <strong style={{ fontSize: '16px', color: 'var(--text-primary)', display: 'block' }}>
                    You've been invited to join {invitation.organization?.name}
                  </strong>
                  <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '14px' }}>
                    Invited by {invitation.sender?.username || 'an admin'}
                  </p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <button className="btn-submit" onClick={() => handleInvitation(invitation._id, 'accept')}>Accept Invitation</button>
                  <button className="btn-cancel" onClick={() => handleInvitation(invitation._id, 'reject')}>Decline</button>
                </div>
              </div>
            ))}
          </div>
        )}
        
        {isLoading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading your organizations...</p>
          </div>
        ) : orgs.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🏢</div>
            <h3>No organizations yet</h3>
            <p>Create an organization to start collaborating with your teams.</p>
            <button className="btn-create mt-4" onClick={() => setIsModalOpen(true)}>
              Create Organization
            </button>
          </div>
        ) : (
          <div className="org-grid">
            {orgs.map(org => (
              <div key={org._id || org.id} className="modern-org-card" style={{ position: 'relative' }} onClick={() => navigate(`/orgs/${org._id || org.id}`)}>
                <div className="card-top">
                  <div className="org-avatar">
                    {org.avatarUrl ? (
                      <img src={org.avatarUrl} alt={org.name} />
                    ) : (
                      <div className="org-avatar-placeholder">
                        {org.name.substring(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <h3 className="card-title">{org.name}</h3>
                </div>
                <p className="card-desc">{org.description || "No description provided."}</p>
                <div className="card-footer" style={{ position: 'relative' }}>
                  <div className="member-info">
                    👥 {org.membersCount !== undefined ? org.membersCount : (org.members ? org.members.length : 1)} Members
                  </div>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <button
                      className="org-delete-btn"
                      style={{ background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '6px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '4px', transition: 'background 0.2s' }}
                      title="Delete Organization"
                      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(248, 81, 73, 0.1)'}
                      onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      onClick={async (e) => {
                        e.stopPropagation();
                        if (await confirmDialog(`Are you absolutely sure you want to delete ${org.name}? This action cannot be undone.`)) {
                          try {
                            await deleteOrganization(org._id || org.id);
                            loadOrganizations();
                          } catch (error) {
                            console.error("Failed to delete organization", error);
                            toast.error(error.response?.data?.message || "Failed to delete organization");
                          }
                        }
                      }}
                    >
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
                    </button>
                    <div className="arrow-icon">→</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Organization</h2>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleCreateOrg}>
              <div className="form-group">
                <label>Organization Name *</label>
                <input 
                  type="text" 
                  value={newOrgName}
                  onChange={(e) => setNewOrgName(e.target.value)}
                  placeholder="e.g. Acme Corp"
                  autoFocus
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea 
                  value={newOrgDesc}
                  onChange={(e) => setNewOrgDesc(e.target.value)}
                  placeholder="What does your organization do?"
                  rows="3"
                  className="modern-textarea"
                />
              </div>
              <div className="form-group">
                <label>Billing Email (Optional)</label>
                <input 
                  type="email" 
                  value={newOrgEmail}
                  onChange={(e) => setNewOrgEmail(e.target.value)}
                  placeholder="billing@example.com"
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-submit" disabled={!newOrgName.trim()}>Create Organization</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Organizations;
