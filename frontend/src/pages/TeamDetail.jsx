import React, { useState, useEffect } from 'react';
import Navbar from '../components/common/Navbar';
import { useParams, Link } from 'react-router-dom';
import {
  addTeamMember,
  assignTeamRepository,
  getTeamById,
  getTeamRepositories,
  removeTeamMember,
} from '../api/team.api';
import { getOrganizationRepositories } from '../api/organization.api';
import { useAuth } from '../hooks/useAuth';
import '../styles/organization.css'; // Reuse org styles for consistency
import toast from 'react-hot-toast';
import { confirmDialog } from '../utils/confirmDialog';

const TeamDetail = () => {
  const { id } = useParams();
  const { currentUser } = useAuth();
  const [team, setTeam] = useState(null);
  const [teamRepositories, setTeamRepositories] = useState([]);
  const [organizationRepositories, setOrganizationRepositories] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Add Member Modal
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [newMemberUsername, setNewMemberUsername] = useState('');
  const [selectedRepositoryId, setSelectedRepositoryId] = useState('');
  const [selectedPermission, setSelectedPermission] = useState('read');

  const loadTeam = async () => {
    setIsLoading(true);
    try {
      const res = await getTeamById(id);
      if (res.data.success) {
        const payload = res.data.data || res.data;
        const loadedTeam = payload.team;
        setTeam(loadedTeam);

        const [teamRepoRes, orgRepoRes] = await Promise.allSettled([
          getTeamRepositories(id),
          loadedTeam.organization ? getOrganizationRepositories(loadedTeam.organization._id || loadedTeam.organization) : Promise.resolve({ data: { repositories: [] } }),
        ]);

        if (teamRepoRes.status === 'fulfilled') {
          const repoPayload = teamRepoRes.value.data.data || teamRepoRes.value.data;
          setTeamRepositories(repoPayload.repositories || []);
        }

        if (orgRepoRes.status === 'fulfilled') {
          const orgRepoPayload = orgRepoRes.value.data.data || orgRepoRes.value.data;
          const repos = orgRepoPayload.repositories || [];
          setOrganizationRepositories(repos);
          if (repos.length > 0) setSelectedRepositoryId(repos[0]._id);
        }
      }
    } catch (error) {
      console.error("Failed to load team details", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTeam();
  }, [id]);

  const handleAssignRepository = async (event) => {
    event.preventDefault();
    if (!selectedRepositoryId) return;

    try {
      await assignTeamRepository(id, selectedRepositoryId, { permission: selectedPermission });
      await loadTeam();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to grant repository access');
    }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!newMemberUsername.trim()) return;
    
    try {
      const payload = newMemberUsername.includes('@')
        ? { email: newMemberUsername }
        : { targetUsername: newMemberUsername };
      const res = await addTeamMember(id, payload);
      if (res.data.success) {
        setIsAddMemberModalOpen(false);
        setNewMemberUsername('');
        loadTeam(); // Reload to get updated members
      }
    } catch (error) {
      console.error("Failed to add member", error);
      toast.error(error.response?.data?.message || "Failed to add member. They must first belong to the organization.");
    }
  };

  const handleRemoveMember = async (userId) => {
    if (!await confirmDialog("Are you sure you want to remove this member?")) return;
    try {
      const res = await removeTeamMember(id, userId);
      if (res.data.success) {
        loadTeam(); // Reload after removal
      }
    } catch (error) {
      console.error("Failed to remove member", error);
      toast.error(error.response?.data?.message || "Failed to remove member.");
    }
  };

  if (isLoading) {
    return (
      <div className="modern-layout">
        <Navbar />
        <div className="loading-state" style={{ marginTop: '100px' }}>
          <div className="spinner"></div>
          <p>Loading team details...</p>
        </div>
      </div>
    );
  }

  if (!team) {
    return (
      <div className="modern-layout">
        <Navbar />
        <div className="empty-state" style={{ marginTop: '100px' }}>
          <h3>Team not found</h3>
          <Link to="/teams" className="btn-create mt-4" style={{ display: 'inline-block', textDecoration: 'none' }}>Back to Teams</Link>
        </div>
      </div>
    );
  }

  const isCurrentUserLead = team.teamLead === currentUser;

  return (
    <div className="modern-layout">
      <Navbar />
      <div className="org-dashboard">
        <div className="org-header-section" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div className="org-profile-header">
            <div className="org-avatar-large" style={{ width: '64px', height: '64px' }}>
              <div className="org-avatar-placeholder" style={{ background: 'linear-gradient(135deg, #a371f7, #58a6ff)' }}>
                {team.name.substring(0, 2).toUpperCase()}
              </div>
            </div>
            <div className="org-info">
              <h1>{team.name}</h1>
              <p className="org-subtitle">{team.description || 'No description provided.'}</p>
            </div>
          </div>
          <div>
            <Link to={`/teams/${id}/settings`} className="btn-secondary" style={{ textDecoration: 'none' }}>Settings</Link>
          </div>
        </div>
        
        <div className="dashboard-header" style={{ marginTop: '24px', borderBottom: 'none' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '600' }}>Team Members ({team.members?.length || 0})</h2>
          {isCurrentUserLead && (
            <button className="btn-create" onClick={() => setIsAddMemberModalOpen(true)}>Add Member</button>
          )}
        </div>
        
        <div className="modern-org-card" style={{ padding: 0 }}>
          {team.members && team.members.length > 0 ? (
            <div className="member-list" style={{ padding: '0 24px' }}>
              {team.members.map(member => {
                const user = member.user || {};
                const isLead = team.teamLead === user._id;
                
                return (
                  <div key={member._id || user._id || `${user.email || user.username}-${member.role}`} className="member-list-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 0', borderBottom: '1px solid #30363d' }}>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <div className="avatar-placeholder" style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--primary)', color: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', marginRight: '16px' }}>
                        {user.username ? user.username.substring(0, 2).toUpperCase() : 'U'}
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{user.username}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{member.role || 'Member'}</div>
                      </div>
                    </div>
                    <div>
                      {isLead ? (
                        <span className="status-badge" style={{ background: 'rgba(163, 113, 247, 0.2)', color: '#a371f7' }}>Team Lead</span>
                      ) : isCurrentUserLead ? (
                        <button className="btn-cancel" style={{ padding: '4px 8px', fontSize: '12px' }} onClick={() => handleRemoveMember(user._id)}>Remove</button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="empty-state" style={{ padding: '48px' }}>
              <p>No members in this team yet.</p>
            </div>
          )}
        </div>

        <div className="dashboard-header" style={{ marginTop: '24px', borderBottom: 'none' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '600' }}>Repository Access ({teamRepositories.length})</h2>
        </div>

        <div className="modern-org-card">
          {isCurrentUserLead && (
            <form onSubmit={handleAssignRepository} style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'end', marginBottom: '20px' }}>
              <div className="form-group" style={{ minWidth: '240px', marginBottom: 0 }}>
                <label>Repository</label>
                <select
                  className="modern-textarea"
                  style={{ minHeight: 'auto' }}
                  value={selectedRepositoryId}
                  onChange={(e) => setSelectedRepositoryId(e.target.value)}
                >
                  {organizationRepositories.map((repo) => (
                    <option key={repo._id} value={repo._id}>{repo.name}</option>
                  ))}
                </select>
              </div>

              <div className="form-group" style={{ minWidth: '180px', marginBottom: 0 }}>
                <label>Permission</label>
                <select
                  className="modern-textarea"
                  style={{ minHeight: 'auto' }}
                  value={selectedPermission}
                  onChange={(e) => setSelectedPermission(e.target.value)}
                >
                  <option value="read">Read</option>
                  <option value="write">Write</option>
                  <option value="maintain">Maintain</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <button className="btn-submit" disabled={!selectedRepositoryId}>
                Grant Access
              </button>
            </form>
          )}

          {teamRepositories.length === 0 ? (
            <div className="empty-state" style={{ padding: '24px' }}>
              <p>No repositories granted yet.</p>
            </div>
          ) : (
            teamRepositories.map((repo) => (
              <div key={repo._id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #30363d' }}>
                <Link to={`/repo/${repo._id}`} style={{ color: 'var(--primary)', textDecoration: 'none', fontWeight: 600 }}>{repo.name}</Link>
                <span className="status-badge active">{repo.permission || 'read'}</span>
              </div>
            ))
          )}
        </div>

        <div className="dashboard-header" style={{ marginTop: '24px', borderBottom: 'none' }}>
          <h2 style={{ fontSize: '20px', fontWeight: '600' }}>Team Activity</h2>
        </div>

        <div className="modern-org-card">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '12px' }}>
            <div className="status-badge active">Members: {team.members?.length || 0}</div>
            <div className="status-badge active">Repositories: {teamRepositories.length}</div>
            <div className="status-badge active">Settings: Available</div>
          </div>
        </div>
      </div>

      {isAddMemberModalOpen && (
        <div className="modal-overlay" onClick={() => setIsAddMemberModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Add Team Member</h2>
              <button className="close-btn" onClick={() => setIsAddMemberModalOpen(false)}>×</button>
            </div>
            
            <form onSubmit={handleAddMember}>
              <div className="form-group">
                <label>Username or Email *</label>
                <input 
                  type="text" 
                  value={newMemberUsername}
                  onChange={(e) => setNewMemberUsername(e.target.value)}
                  placeholder="developer@test.com"
                  autoFocus
                  required
                />
                <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '8px' }}>
                  User must already be a member of the parent Organization.
                </p>
              </div>
              
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setIsAddMemberModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-submit" disabled={!newMemberUsername.trim()}>Add Member</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamDetail;
