import React, { useState, useEffect } from "react";
import Navbar from "../components/common/Navbar";
import { useParams, Link, useNavigate } from "react-router-dom";
import { getTeamById, updateTeam } from "../api/team.api";
import "../styles/organization.css";
import toast from 'react-hot-toast';

const TeamSettings = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [team, setTeam] = useState(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const loadTeam = async () => {
    setIsLoading(true);
    try {
      const res = await getTeamById(id);
      if (res.data.success) {
        const payload = res.data.data || res.data;
        const t = payload.team;
        setTeam(t);
        setName(t.name);
        setDescription(t.description || "");
      }
    } catch (error) {
      console.error("Failed to load team", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadTeam();
  }, [id]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await updateTeam(id, { name, description });
      if (res.data.success) {
        toast.success("Settings saved successfully");
        navigate(`/teams/${id}`);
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
        <div className="loading-state" style={{ marginTop: "100px" }}>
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
        <div className="dashboard-header" style={{ borderBottom: "none", paddingBottom: "0" }}>
          <div>
            <h1 style={{ fontSize: "24px" }}>
              <Link to={`/teams/${id}`} style={{ textDecoration: "none", color: "#58a6ff" }}>{team?.name || id}</Link> / Settings
            </h1>
          </div>
        </div>
        
        <div className="org-content-grid" style={{ gridTemplateColumns: "250px 1fr", marginTop: "24px" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            <div className="org-tab active" style={{ borderRadius: "6px", cursor: "pointer" }}>Profile</div>
            <div className="org-tab" style={{ border: "none", opacity: 0.5, cursor: "not-allowed" }}>Security</div>
          </div>
          
          <div className="modern-org-card">
            <div className="card-top">
              <h3 className="card-title">Team Profile</h3>
            </div>
            <div style={{ marginTop: "20px" }}>
              <div className="form-group" style={{ marginBottom: "16px" }}>
                <label>Team Name</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)}
                  className="modern-textarea"
                  style={{ minHeight: "auto" }}
                />
              </div>
              <div className="form-group" style={{ marginBottom: "24px" }}>
                <label>Description</label>
                <textarea 
                  rows="4" 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="modern-textarea"
                  placeholder="Tell us about this team"
                ></textarea>
              </div>
              <button 
                className="btn-submit" 
                onClick={handleSave} 
                disabled={isSaving || !name.trim()}
              >
                {isSaving ? "Saving..." : "Save Settings"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeamSettings;
