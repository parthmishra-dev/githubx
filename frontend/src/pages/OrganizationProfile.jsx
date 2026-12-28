import React, { useState, useEffect } from 'react';
import Navbar from '../components/common/Navbar';
import { useParams, Link } from 'react-router-dom';
import {
  getOrganizationActivity,
  getOrganizationById,
  getOrganizationRepositories,
} from '../api/organization.api';
import { getOrganizationTeams } from '../api/team.api';
import '../styles/organization.css';

const OrganizationProfile = () => {
  const { id } = useParams();
  const [org, setOrg] = useState(null);
  const [teams, setTeams] = useState([]);
  const [repositories, setRepositories] = useState([]);
  const [activities, setActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadOrganization = async () => {
    setIsLoading(true);
    try {
      const orgRes = await getOrganizationById(id);
      if (orgRes.data.success) {
        const orgPayload = orgRes.data.data || orgRes.data;
        setOrg(orgPayload.organization);
      }

      const [teamRes, repoRes, activityRes] = await Promise.allSettled([
        getOrganizationTeams(id),
        getOrganizationRepositories(id),
        getOrganizationActivity(id),
      ]);

      if (teamRes.status === 'fulfilled' && teamRes.value.data.success) {
        const teamPayload = teamRes.value.data.data || teamRes.value.data;
        setTeams(teamPayload.teams || []);
      }

      if (repoRes.status === 'fulfilled' && repoRes.value.data.success) {
        const repoPayload = repoRes.value.data.data || repoRes.value.data;
        setRepositories(repoPayload.repositories || []);
      }

      if (activityRes.status === 'fulfilled' && activityRes.value.data.success) {
        const activityPayload = activityRes.value.data.data || activityRes.value.data;
        setActivities(activityPayload.activities || []);
      }
    } catch (error) {
      console.error("Failed to load organization", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOrganization();
  }, [id]);

  if (isLoading) {
    return (
      <div className="modern-layout">
        <Navbar />
        <div className="loading-state" style={{ marginTop: '100px' }}>
          <div className="spinner"></div>
          <p>Loading organization profile...</p>
        </div>
      </div>
    );
  }

  if (!org) {
    return (
      <div className="modern-layout">
        <Navbar />
        <div className="empty-state" style={{ marginTop: '100px' }}>
          <h3>Organization not found</h3>
          <Link to="/orgs" className="btn-create mt-4" style={{ display: 'inline-block', textDecoration: 'none' }}>Back to Organizations</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="modern-layout">
      <Navbar />
      <div className="org-dashboard">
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
        
        <div className="org-tabs">
          <Link to={`/orgs/${id}`} className="org-tab active">Overview</Link>
          <Link to={`/orgs/${id}/repositories`} className="org-tab">Repositories</Link>
          <Link to={`/orgs/${id}/projects`} className="org-tab">Projects</Link>
          <Link to={`/orgs/${id}/members`} className="org-tab">Members ({org.members?.length || 0})</Link>
          <Link to={`/orgs/${id}/settings`} className="org-tab">Settings</Link>
        </div>
        
        <div className="org-content-grid" style={{ marginTop: '24px' }}>
          <div className="org-main-column">
            
            {/* Repositories */}
            <div className="modern-org-card">
              <div className="card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 className="card-title">Top Repositories</h3>
                <Link to={`/orgs/${id}/repositories`} style={{ fontSize: '12px', color: 'var(--primary)', textDecoration: 'none' }}>View All</Link>
              </div>
              {repositories.length === 0 ? (
                <div className="empty-state" style={{ padding: '24px' }}>
                  <p>No repositories yet.</p>
                  <Link to={`/orgs/${id}/repositories`} className="btn-create mt-4" style={{ display: 'inline-block', textDecoration: 'none' }}>Create Repository</Link>
                </div>
              ) : (
                repositories.slice(0, 5).map((repo) => (
                  <div key={repo._id} style={{ padding: '12px 0', borderBottom: '1px solid #30363d' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Link to={`/repo/${repo._id}`} style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none', fontSize: '16px' }}>{repo.name}</Link>
                      <span className="status-badge" style={{ fontSize: '10px' }}>{repo.visibility || 'Public'}</span>
                    </div>
                    <p style={{ color: 'var(--text-muted)', margin: '4px 0 0', fontSize: '14px' }}>{repo.description || 'No description provided.'}</p>
                  </div>
                ))
              )}
            </div>

            {/* Teams */}
            <div className="modern-org-card">
              <div className="card-top" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 className="card-title">Teams</h3>
                <Link to="/teams" style={{ fontSize: '12px', color: 'var(--primary)', textDecoration: 'none' }}>Manage Teams</Link>
              </div>
              
              {teams.length === 0 ? (
                <div className="empty-state" style={{ padding: '32px' }}>
                  <p>No teams have been created yet.</p>
                  <Link to="/teams" className="btn-create mt-4" style={{ display: 'inline-block', textDecoration: 'none' }}>Create Team</Link>
                </div>
              ) : (
                <div className="team-list">
                  {teams.slice(0, 5).map(team => (
                    <div key={team._id} className="team-list-item" style={{ padding: '16px 0', borderBottom: '1px solid #30363d' }}>
                      <Link to={`/teams/${team._id}`} style={{ color: 'var(--primary)', fontWeight: '600', textDecoration: 'none', fontSize: '16px' }}>{team.name}</Link>
                      <p style={{ color: 'var(--text-muted)', fontSize: '14px', margin: '4px 0 0 0' }}>{team.description || "No description."}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
          
          <div className="org-sidebar">
            {/* Activity */}
            <div className="modern-org-card">
              <div className="card-top">
                <h3 className="card-title">Recent Activity</h3>
              </div>
              {activities.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', padding: '16px 0' }}>No activity yet.</p>
              ) : (
                <div style={{ marginTop: '12px' }}>
                  {activities.slice(0, 10).map((activity) => (
                    <div key={activity._id} style={{ padding: '12px 0', borderBottom: '1px solid #30363d', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#3fb950', marginTop: '6px', flexShrink: 0 }}></div>
                      <div>
                        <div style={{ color: 'var(--text-primary)', fontSize: '14px', lineHeight: '1.4' }}>
                          <span style={{ fontWeight: 600 }}>{activity.user?.username || 'Someone'}</span> {activity.actionType.replaceAll('_', ' ').toLowerCase()}
                        </div>
                        <div style={{ color: 'var(--text-muted)', fontSize: '12px', marginTop: '4px' }}>
                          {new Date(activity.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* People */}
            <div className="modern-org-card">
              <div className="card-top">
                <h3 className="card-title">People</h3>
              </div>
              <div className="org-member-list" style={{ marginTop: '16px' }}>
                {org.members && org.members.slice(0, 5).map(m => (
                  <div key={m._id || m.user?._id} className="org-member-item" style={{ display: 'flex', alignItems: 'center', marginBottom: '16px' }}>
                    <div className="org-member-avatar" style={{ width: '36px', height: '36px', borderRadius: '50%', background: 'linear-gradient(135deg, #1f6feb, #8a2be2)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '14px', marginRight: '12px' }}>
                      {m.user?.username ? m.user.username.substring(0, 2).toUpperCase() : 'U'}
                    </div>
                    <div>
                      <div style={{ fontSize: '14px', color: 'var(--text-primary)', fontWeight: '600' }}>{m.user?.username || 'Unknown User'}</div>
                      <div style={{ fontSize: '12px', color: 'var(--text-muted)', textTransform: 'capitalize' }}>{m.role}</div>
                    </div>
                  </div>
                ))}
              </div>
              <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid #30363d' }}>
                <Link to={`/orgs/${id}/members`} style={{ color: 'var(--primary)', textDecoration: 'none', fontSize: '14px', fontWeight: '500' }}>View all members</Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrganizationProfile;
