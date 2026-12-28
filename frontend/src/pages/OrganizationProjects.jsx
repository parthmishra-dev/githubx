import React, { useState, useEffect } from 'react';
import Navbar from '../components/common/Navbar';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getOrganizationById } from '../api/organization.api';
import { getOrganizationProjects, createProject } from '../api/project.api';
import toast from 'react-hot-toast';
import '../styles/organization.css';
import '../styles/project.css';

const OrganizationProjects = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [org, setOrg] = useState(null);
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [orgRes, projRes] = await Promise.all([
        getOrganizationById(id),
        getOrganizationProjects(id)
      ]);
      
      if (orgRes.data.success) {
        setOrg(orgRes.data.data?.organization || orgRes.data.organization);
      }
      
      if (projRes.data.success) {
        setProjects(projRes.data.data?.projects || projRes.data.projects || []);
      }
    } catch (error) {
      console.error("Failed to load organization projects", error);
      toast.error("Failed to load projects.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    
    try {
      const res = await createProject({ 
        name: newProjectName, 
        description: newProjectDesc || "Organization project",
        organizationId: id 
      });
      if (res.data.success) {
        const payload = res.data.data || res.data;
        setIsModalOpen(false);
        setNewProjectName('');
        setNewProjectDesc('');
        navigate(`/projects/${payload.project._id || payload.project.id}`);
      }
    } catch (error) {
      console.error("Failed to create project", error);
      toast.error("Failed to create project. Please try again.");
    }
  };

  return (
    <div className="modern-layout">
      <Navbar />
      <div className="org-container" style={{ padding: '24px' }}>
        <div className="dashboard-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <div>
            <h1 style={{ margin: 0, fontSize: '24px' }}>
              <Link to={`/orgs/${id}`} style={{ textDecoration: 'none', color: 'var(--primary)' }}>
                {org ? org.name : id}
              </Link> 
              <span style={{ color: 'var(--text-muted)', margin: '0 8px' }}>/</span> 
              Projects
            </h1>
            <p className="subtitle" style={{ margin: '8px 0 0 0', color: 'var(--text-muted)' }}>Manage organization projects, boards, and tasks.</p>
          </div>
          <button className="btn-create" onClick={() => setIsModalOpen(true)}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginRight: '8px', verticalAlign: 'text-bottom' }}>
              <path d="M8 3.33331V12.6666" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M3.3335 8H12.6668" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            New Project
          </button>
        </div>
        
        {isLoading ? (
          <div className="loading-state" style={{ marginTop: '40px' }}>
            <div className="spinner"></div>
            <p>Loading projects...</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="modern-org-card" style={{ padding: '64px 24px', textAlign: 'center' }}>
            <div className="empty-icon" style={{ fontSize: '48px', marginBottom: '16px' }}>📋</div>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '20px' }}>No projects found</h3>
            <p style={{ color: 'var(--text-muted)', margin: '0 0 24px 0' }}>Get started by creating a new project board for your organization.</p>
            <button className="btn-create" onClick={() => setIsModalOpen(true)}>
              Create Project
            </button>
          </div>
        ) : (
          <div className="project-grid">
            {projects.map(p => (
              <div key={p.id || p._id} className="modern-project-card" onClick={() => navigate(`/projects/${p.id || p._id}`)}>
                <div className="card-top">
                  <h3 className="card-title">{p.name}</h3>
                  <span className={`status-badge ${p.status ? p.status.toLowerCase() : 'open'}`}>
                    {p.status || 'Active'}
                  </span>
                </div>
                <p className="card-desc">{p.description || "No description provided."}</p>
                <div className="card-footer">
                  <div className="date-info">
                    Updated {new Date(p.updatedAt || p.createdAt).toLocaleDateString()}
                  </div>
                  <div className="arrow-icon">→</div>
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
              <h2>Create Organization Project</h2>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleCreateProject}>
              <div className="form-group">
                <label>Project Name *</label>
                <input 
                  type="text" 
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="e.g. Q3 Roadmap"
                  autoFocus
                  required
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea 
                  value={newProjectDesc}
                  onChange={(e) => setNewProjectDesc(e.target.value)}
                  placeholder="What is this project about?"
                  rows="3"
                  className="modern-textarea"
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-cancel" onClick={() => setIsModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn-submit" disabled={!newProjectName.trim()}>Create Project</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrganizationProjects;
