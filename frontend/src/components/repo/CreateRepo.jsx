import React, { useState } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import "../../styles/repo.css";
import Navbar from "../common/Navbar";
import { createRepo } from "../../api/repo.api";
import { getAllOrganizations } from "../../api/organization.api";

const CreateRepo = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    visibility: "public",
    organizationId: "",
  });

  const [loading, setLoading] = useState(false);
  const [organizations, setOrganizations] = useState([]);
  
  React.useEffect(() => {
    const fetchOrgs = async () => {
      try {
        const res = await getAllOrganizations();
        if (res.data.success) {
          const payload = res.data.data || res.data;
          setOrganizations(payload.organizations || []);
        }
      } catch(e) {
        console.error("Failed to fetch organizations", e);
      }
    };
    fetchOrgs();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const createRepository = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Repository name is required");
      return;
    }

    try {
      setLoading(true);
      const res = await createRepo(formData);
      const payload = res.data.data || res.data;

      toast.success("Repository created 🚀");

      setTimeout(() => {
        navigate(`/repo/${payload.repository._id}`);
      }, 800);
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to create repository");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <div className="repo-page">
        <div className="repo-container">
          <div className="repo-header-section">
            <h1>Create a new repository</h1>
            <p className="repo-subtitle">
              A repository contains all your project files and revision history.
            </p>
          </div>

          <form onSubmit={createRepository} className="repo-form">
            <div className="repo-group">
              <label htmlFor="organizationId">Owner</label>
              <select
                name="organizationId"
                value={formData.organizationId}
                onChange={handleChange}
                className="input-premium"
                style={{ appearance: "auto" }}
              >
                <option value="">Personal Account</option>
                {organizations.map(org => (
                  <option key={org._id || org.id} value={org._id || org.id}>{org.name}</option>
                ))}
              </select>
            </div>
            
            <div className="repo-group">
              <label htmlFor="name">
                Repository name *
                <small className="muted">Great repository names are short and memorable.</small>
              </label>
              <input
                id="name"
                type="text"
                name="name"
                className="input-premium"
                placeholder="my-awesome-project"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="repo-group">
              <label htmlFor="description">
                Description <span className="muted">(optional)</span>
              </label>
              <textarea
                id="description"
                name="description"
                rows="3"
                className="input-premium repo-description-input"
                placeholder="Write a short description..."
                value={formData.description}
                onChange={handleChange}
              />
            </div>

            <div className="repo-group">
              <label>Visibility</label>
              <div className="visibility-box">
                <label className="radio-option">
                  <input
                    type="radio"
                    name="visibility"
                    value="public"
                    checked={formData.visibility === "public"}
                    onChange={handleChange}
                  />
                  <span>
                    <strong>Public</strong>
                    <small className="muted">Anyone on the internet can see this repository.</small>
                  </span>
                </label>

                <label className="radio-option">
                  <input
                    type="radio"
                    name="visibility"
                    value="private"
                    checked={formData.visibility === "private"}
                    onChange={handleChange}
                  />
                  <span>
                    <strong>Private</strong>
                    <small className="muted">You choose who can see and commit to this repository.</small>
                  </span>
                </label>
              </div>
            </div>

            <div className="form-footer">
              <button
                type="submit"
                className="btn btn-primary-glow repo-submit-btn"
                disabled={loading}
              >
                {loading ? "Creating…" : "🚀 Create Repository"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
};

export default CreateRepo;
