import React, { useState, useEffect } from 'react';
import Navbar from '../components/common/Navbar';
import { useNavigate, Link } from 'react-router-dom';
import { getAllTeams, createTeam, deleteTeam } from '../api/team.api';
import { getAllOrganizations } from '../api/organization.api';
import '../styles/organization.css'; // Reusing org styles for modern layout
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext';
import { confirmDialog } from '../utils/confirmDialog';

const Teams = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [teams, setTeams] = useState([]);
  const [orgs, setOrgs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New Team Form
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamDesc, setNewTeamDesc] = useState('');
  const [selectedOrg, setSelectedOrg] = useState('');

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [teamsRes, orgsRes] = await Promise.all([
        getAllTeams(),
        getAllOrganizations()
      ]);
      
      if (teamsRes.data.success) {
        const payload = teamsRes.data.data || teamsRes.data;
        setTeams(payload.teams || []);
      }
      
      if (orgsRes.data.success) {
        const payload = orgsRes.data.data || orgsRes.data;
        setOrgs(payload.organizations || []);
        if (payload.organizations && payload.organizations.length > 0) {
          setSelectedOrg(payload.organizations[0]._id || payload.organizations[0].id);
        }
      }
    } catch (error) {
      console.error("Failed to load data", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!newTeamName.trim() || !selectedOrg) return;
    
    try {
      const res = await createTeam({ 
        name: newTeamName, 
        description: newTeamDesc,
        organizationId: selectedOrg
      });
      
      if (res.data.success) {
        const payload = res.data.data || res.data;
        setIsModalOpen(false);
        setNewTeamName('');
        setNewTeamDesc('');
        navigate(`/teams/${payload.team._id || payload.team.id}`);
      }
    } catch (error) {
      console.error("Failed to create team", error);
      toast.error("Failed to create team. Please try again.");
    }
  };

  const handleDeleteTeam = async (e, teamId) => {
    e.stopPropagation();
    const confirmed = await confirmDialog("Are you sure you want to delete this team?");
    if (!confirmed) return;
    try {
      const res = await deleteTeam(teamId);
      if (res.data.success) {
        toast.success("Team deleted successfully");
        loadData();
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete team");
    }
  };

  return (
    <div className="modern-layout">
      <Navbar />
      <div className="org-dashboard">
        <div className="dashboard-header">
          <div>
            <h1>Your Teams</h1>
            <p className="subtitle">Collaborate closely with your team members.</p>
          </div>
          <button className="btn-create" onClick={() => setIsModalOpen(true)}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M8 3.33331V12.6666" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M3.3335 8H12.6668" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            New Team
          </button>
        </div>
        
        {isLoading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading your teams...</p>
          </div>
        ) : teams.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">🤝</div>
            <h3>No teams yet</h3>
            <p>Join or create a team within an organization.</p>
            <button className="btn-create mt-4" onClick={() => setIsModalOpen(true)}>
              Create Team
            </button>
          </div>
        ) : (
          <div className="team-list">
            {teams.map(team => {
              const isLead = team.teamLead === currentUser || team.userRole === 'lead';
              return (
                <div key={team._id || team.id} className="modern-org-card team-card-hover" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', cursor: 'pointer', transition: 'background-color 0.2s' }} onClick={() => navigate(`/teams/${team._id || team.id}`)}>
                  <div>
                    <h3 className="card-title" style={{ marginBottom: '8px' }}>{team.name}</h3>
                    <p className="card-desc" style={{ margin: 0 }}>{team.description || "No description provided."}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div className="member-info" style={{ justifyContent: 'flex-end', marginBottom: '8px' }}>
                        👥 {team.memberCount !== undefined ? team.memberCount : (team.members ? team.members.length : 1)} Members
                      </div>
                      <div className="status-badge active" style={{ display: 'inline-block' }}>Active</div>
                    </div>
                    {isLead && (
                      <button 
                        className="btn-cancel" 
                        style={{ padding: '6px 12px', fontSize: '13px' }}
                        onClick={(e) => handleDeleteTeam(e, team._id || team.id)}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Create New Team</h2>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>×</button>
            </div>
            
            {orgs.length === 0 ? (
              <div className="empty-state" style={{ padding: '24px' }}>
                <p>You must belong to an organization before creating a team.</p>
                <Link to="/orgs" className="btn-create mt-4" style={{ display: 'inline-block', textDecoration: 'none' }}>Go to Organizations</Link>
              </div>
            ) : (
              <form onSubmit={handleCreateTeam}>
                <div className="form-group" style={{ marginBottom: '16px' }}>
                  <label>Select Organization *</label>
                  <select 
                    className="modern-textarea" 
                    style={{ minHeight: 'auto' }}
                    value={selectedOrg} 
                    onChange={e => setSelectedOrg(e.target.value)}
                    required
                  >
                    {orgs.map(org => (
                      <option key={org._id || org.id} value={org._id || org.id}>{org.name}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label>Team Name *</label>
                  <input 
                    type="text" 
                    value={newTeamName}
                    onChange={(e) => setNewTeamName(e.target.value)}
                    placeholder="e.g. Engineering"
                    autoFocus
                    required
                  />
                </div>
                <div className="form-group">
                  <label>Description</label>
                  <textarea 
                    value={newTeamDesc}
                    onChange={(e) => setNewTeamDesc(e.target.value)}
                    placeholder="What is this team responsible for?"
                    rows="3"
                    className="modern-textarea"
                  />
                </div>
                <div className="modal-actions">
                  <button type="button" className="btn-cancel" onClick={() => setIsModalOpen(false)}>Cancel</button>
                  <button type="submit" className="btn-submit" disabled={!newTeamName.trim() || !selectedOrg}>Create Team</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Teams;
