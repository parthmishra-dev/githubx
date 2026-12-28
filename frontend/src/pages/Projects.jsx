// Force Vite HMR reload
import React, { useState, useEffect } from 'react';
import Navbar from '../components/common/Navbar';
import { useNavigate } from 'react-router-dom';
import { getAllProjects, createProject, deleteProject } from '../api/project.api';
import '../styles/project.css';
import toast from 'react-hot-toast';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  const loadProjects = async () => {
    setIsLoading(true);
    try {
      const res = await getAllProjects();
      if (res.data.success) {
        const payload = res.data.data || res.data;
        setProjects(payload.projects || []);
      }
    } catch (error) {
      console.error("Failed to load projects", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const [projectToDelete, setProjectToDelete] = useState(null);

  const confirmDeleteProject = async () => {
    if (!projectToDelete) return;
    try {
      await deleteProject(projectToDelete);
      toast.success("Project deleted successfully");
      loadProjects();
    } catch (error) {
      console.error("Failed to delete project", error);
      toast.error("Failed to delete project");
    } finally {
      setProjectToDelete(null);
    }
  };

  const handleCreateProject = async (e) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    
    try {
      const res = await createProject({ name: newProjectName, description: "New project" });
      if (res.data.success) {
        const payload = res.data.data || res.data;
        setIsModalOpen(false);
        setNewProjectName('');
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
      <div className="project-dashboard">
        <div className="dashboard-header">
          <div>
            <h1>Your Projects</h1>
            <p className="subtitle">Manage your boards, tasks, and team productivity.</p>
          </div>
          <button className="btn-create" onClick={() => setIsModalOpen(true)}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M8 3.33331V12.6666" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M3.3335 8H12.6668" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            New Project
          </button>
        </div>
        
        {isLoading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading your projects...</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📊</div>
            <h3>No projects yet</h3>
            <p>Create your first project to start organizing your work in a Kanban board.</p>
            <button className="btn-create mt-4" onClick={() => setIsModalOpen(true)}>
              Create Project
            </button>
          </div>
        ) : (
          <div className="project-grid">
            {projects.map(p => (
              <div key={p.id || p._id} className="modern-project-card" onClick={() => navigate(`/projects/${p.id || p._id}`)}>
                <div className="card-top">
                  <h3 className="card-title">{p.name}</h3>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span className={`status-badge ${p.status ? p.status.toLowerCase() : 'open'}`}>
                      {p.status || 'Active'}
                    </span>
                    <button 
                      style={{ background: 'transparent', border: '1px solid var(--danger)', color: 'var(--danger)', padding: '2px 8px', fontSize: '12px', borderRadius: '4px', cursor: 'pointer' }}
                      onClick={(e) => { e.stopPropagation(); setProjectToDelete(p.id || p._id); }}
                    >
                      Delete
                    </button>
                  </div>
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
              <h2>Create New Project</h2>
              <button className="close-btn" onClick={() => setIsModalOpen(false)}>×</button>
            </div>
            <form onSubmit={handleCreateProject}>
              <div className="form-group">
                <label>Project Name</label>
                <input 
                  type="text" 
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="e.g. Task Manager Roadmap"
                  autoFocus
                  required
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
      {projectToDelete && (
        <div className="modal-overlay" onClick={() => setProjectToDelete(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Delete Project</h2>
              <button className="close-btn" onClick={() => setProjectToDelete(null)}>×</button>
            </div>
            <div style={{ padding: '20px 0', color: 'var(--text-primary)' }}>
              Are you sure you want to delete this project? This action cannot be undone.
            </div>
            <div className="modal-actions" style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px', marginTop: '20px' }}>
              <button type="button" className="btn-cancel" onClick={() => setProjectToDelete(null)}>Cancel</button>
              <button type="button" className="btn-submit danger" onClick={confirmDeleteProject}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Projects;
