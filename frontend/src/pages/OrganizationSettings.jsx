import React, { useState, useEffect } from 'react';
import Navbar from '../components/common/Navbar';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { getOrganizationById, updateOrganization, deleteOrganization } from '../api/organization.api';
import '../styles/organization.css';
import toast from 'react-hot-toast';
import { confirmDialog } from '../utils/confirmDialog';

const OrganizationSettings = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [org, setOrg] = useState(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const loadOrganization = async () => {
    setIsLoading(true);
    try {
      const res = await getOrganizationById(id);
      if (res.data.success) {
        const payload = res.data.data || res.data;
        const o = payload.organization;
        setOrg(o);
        setName(o.name);
        setDescription(o.description || '');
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

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await updateOrganization(id, { name, description });
      if (res.data.success) {
        toast.success("Settings saved successfully");
        navigate(`/orgs/${id}`);
      }
    } catch (error) {
      console.error("Failed to save settings", error);
      toast.error("Failed to save settings");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="modern-layout">
        <Navbar />
        <div className="loading-state" style={{ marginTop: '100px' }}>
          <div className="spinner"></div>
          <p>Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="modern-layout">
      <Navbar />
      <div className="org-dashboard">
        <div className="dashboard-header" style={{ borderBottom: 'none', paddingBottom: '0' }}>
          <div>
            <h1 style={{ fontSize: '24px' }}>
              <Link to={`/orgs/${id}`} style={{ textDecoration: 'none', color: 'var(--primary)' }}>{org?.name || id}</Link> / Settings
            </h1>
          </div>
        </div>
        
        <div className="org-content-grid" style={{ gridTemplateColumns: '250px 1fr', marginTop: '24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div className="org-tab active" style={{ borderRadius: '6px', cursor: 'pointer' }}>Profile</div>
            <div className="org-tab" style={{ border: 'none', opacity: 0.5, cursor: 'not-allowed' }}>Billing</div>
            <div className="org-tab" style={{ border: 'none', opacity: 0.5, cursor: 'not-allowed' }}>Security</div>
          </div>
          
          <div className="modern-org-card">
            <div className="card-top">
              <h3 className="card-title">Organization Profile</h3>
            </div>
            <div style={{ marginTop: '20px' }}>
              <div className="form-group" style={{ marginBottom: '16px' }}>
                <label>Display Name</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)}
                  className="modern-textarea"
                  style={{ minHeight: 'auto' }}
                />
              </div>
              <div className="form-group" style={{ marginBottom: '24px' }}>
                <label>Description</label>
                <textarea 
                  rows="4" 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="modern-textarea"
                  placeholder="Tell us about this organization"
                ></textarea>
              </div>
              <button 
                className="btn-submit" 
                onClick={handleSave} 
                disabled={isSaving || !name.trim()}
              >
                {isSaving ? 'Saving...' : 'Save Settings'}
              </button>
            </div>
            
            <div style={{ marginTop: '40px', borderTop: '1px solid var(--border-color)', paddingTop: '20px' }}>
              <h3 className="card-title" style={{ color: 'var(--danger)' }}>Danger Zone</h3>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '16px', fontSize: '14px' }}>
                Once you delete an organization, there is no going back. Please be certain.
              </p>
              <button 
                className="btn-cancel" 
                style={{ color: 'var(--danger)', borderColor: 'rgba(248, 81, 73, 0.4)', background: 'transparent' }}
                onClick={async () => {
                  if (await confirmDialog(`Are you absolutely sure you want to delete ${org?.name}? This action cannot be undone.`)) {
                    try {
                      await deleteOrganization(id);
                      navigate('/orgs');
                    } catch (error) {
                      console.error("Failed to delete organization", error);
                      toast.error(error.response?.data?.message || "Failed to delete organization");
                    }
                  }
                }}
              >
                Delete Organization
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrganizationSettings;
