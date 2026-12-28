import React, { useEffect, useState } from 'react';
import Navbar from '../components/common/Navbar';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { createRepo } from '../api/repo.api';
import { getOrganizationById, getOrganizationRepositories } from '../api/organization.api';
import '../styles/organization.css';
import toast from 'react-hot-toast';

const OrganizationRepositories = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [org, setOrg] = useState(null);
  const [repositories, setRepositories] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [orgRes, repoRes] = await Promise.all([
        getOrganizationById(id),
        getOrganizationRepositories(id),
      ]);
      setOrg((orgRes.data.data || orgRes.data).organization);
      setRepositories((repoRes.data.data || repoRes.data).repositories || []);
    } catch (error) {
      console.error('Failed to load organization repositories', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleCreateRepository = async (event) => {
    event.preventDefault();
    if (!name.trim()) return;

    setCreating(true);
    try {
      const response = await createRepo({
        name,
        description,
        organizationId: id,
        visibility: 'public',
      });
      const payload = response.data.data || response.data;
      const repository = payload.repository;
      setName('');
      setDescription('');
      navigate(`/repo/${repository._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create organization repository');
    } finally {
      setCreating(false);
    }
  };

  if (loading) {
    return (
      <div className="modern-layout">
        <Navbar />
        <div className="loading-state" style={{ marginTop: '100px' }}>
          <div className="spinner"></div>
          <p>Loading repositories...</p>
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
          <Link to={`/orgs/${id}/repositories`} className="org-tab active">Repositories</Link>
          <Link to={`/orgs/${id}/projects`} className="org-tab">Projects</Link>
          <Link to={`/orgs/${id}/members`} className="org-tab">Members ({org?.members?.length || 0})</Link>
          <Link to={`/orgs/${id}/settings`} className="org-tab">Settings</Link>
        </div>

        <div className="org-content-grid" style={{ marginTop: '24px' }}>
          <div className="org-main-column">
            <div className="modern-org-card">
              <div className="card-top">
                <h3 className="card-title">Organization Repositories</h3>
              </div>
              {repositories.length === 0 ? (
                <div className="empty-state" style={{ padding: '32px' }}>
                  <h3>No repositories found</h3>
                  <p>This organization doesn't have any repositories yet.</p>
                </div>
              ) : (
                repositories.map((repo) => (
                  <div key={repo._id} className="team-list-item" style={{ padding: '16px 0', borderBottom: '1px solid #30363d' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <Link to={`/repo/${repo._id}`} style={{ color: 'var(--primary)', fontWeight: 600, textDecoration: 'none', fontSize: '18px' }}>
                        {repo.name}
                      </Link>
                      <span className="status-badge" style={{ fontSize: '12px' }}>{repo.visibility || 'Public'}</span>
                    </div>
                    <p style={{ color: 'var(--text-muted)', margin: '8px 0 0', fontSize: '14px' }}>{repo.description || 'No description provided.'}</p>
                    <div style={{ marginTop: '8px', fontSize: '12px', color: 'var(--text-muted)' }}>
                      Updated {new Date(repo.updatedAt || repo.createdAt).toLocaleDateString()}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="org-sidebar">
            <div className="modern-org-card">
              <h3 className="card-title">Create Repository</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginBottom: '16px' }}>Create a new repository owned by this organization.</p>
              <form onSubmit={handleCreateRepository}>
                <div className="form-group" style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '8px' }}>Repository name *</label>
                  <input 
                    value={name} 
                    onChange={(e) => setName(e.target.value)} 
                    placeholder="e.g., enterprise-dashboard" 
                    required 
                    style={{ width: '100%', padding: '8px 12px', background: 'var(--bg-primary)', border: '1px solid #30363d', borderRadius: '6px', color: 'var(--text-primary)' }}
                  />
                </div>
                <div className="form-group" style={{ marginBottom: '16px' }}>
                  <label style={{ display: 'block', fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '8px' }}>Description</label>
                  <textarea 
                    className="modern-textarea" 
                    rows="3" 
                    value={description} 
                    onChange={(e) => setDescription(e.target.value)} 
                    placeholder="Short description of this repository" 
                  />
                </div>
                <button className="btn-submit" disabled={creating || !name.trim()} style={{ width: '100%' }}>
                  {creating ? 'Creating...' : 'Create Repository'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrganizationRepositories;
