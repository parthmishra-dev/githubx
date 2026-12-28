import React, { useState, useEffect } from "react";
import { getMilestones, createMilestone, deleteMilestone } from "../../api/milestone.api";
import toast from "react-hot-toast";

const RepoMilestones = ({ repoId }) => {
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [dueDate, setDueDate] = useState("");

  const fetchMilestones = async () => {
    try {
      const res = await getMilestones(repoId);
      const unwrapped = res.data.data || res.data;
      setMilestones(unwrapped.milestones || []);
    } catch {
      toast.error("Failed to fetch milestones");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (repoId) fetchMilestones();
  }, [repoId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createMilestone({ repositoryId: repoId, title, description, dueDate });
      toast.success("Milestone created");
      setTitle("");
      setDescription("");
      setDueDate("");
      fetchMilestones();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create milestone");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteMilestone(id);
      toast.success("Milestone deleted");
      fetchMilestones();
    } catch {
      toast.error("Failed to delete milestone");
    }
  };

  if (loading) return <div>Loading milestones...</div>;

  return (
    <div>
      <div style={{ marginBottom: "20px", background: "var(--surface-color)", padding: "16px", borderRadius: "8px" }}>
        <h3>New Milestone</h3>
        <form onSubmit={handleCreate} style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "10px" }}>
          <input type="text" placeholder="Title (e.g. Sprint 1, Version 1.0)" value={title} onChange={(e) => setTitle(e.target.value)} required style={{ padding: "8px", borderRadius: "4px", border: "1px solid var(--border-color)", background: "transparent", color: "var(--text-color)" }} />
          <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} style={{ padding: "8px", borderRadius: "4px", border: "1px solid var(--border-color)", background: "transparent", color: "var(--text-color)", minHeight: "60px" }} />
          <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
            <span style={{ fontSize: "14px", color: "var(--text-secondary)" }}>Due Date:</span>
            <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} style={{ padding: "8px", borderRadius: "4px", border: "1px solid var(--border-color)", background: "transparent", color: "var(--text-color)" }} />
          </div>
          <button type="submit" className="repo-action-btn" style={{ width: "fit-content" }}>Create Milestone</button>
        </form>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {milestones.map((m) => (
          <div key={m._id} style={{ padding: "16px", background: "var(--surface-color)", borderRadius: "8px", border: "1px solid var(--border-color)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <h3 style={{ margin: "0 0 8px 0" }}>{m.title}</h3>
                <p style={{ margin: "0 0 8px 0", color: "var(--text-secondary)", fontSize: "14px" }}>{m.description}</p>
                {m.dueDate && (
                  <span style={{ fontSize: "12px", color: "var(--text-secondary)" }}>
                    📅 Due by {new Date(m.dueDate).toLocaleDateString()}
                  </span>
                )}
              </div>
              <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                <span className={`status-badge ${m.state === "open" ? "open" : "closed"}`}>
                  {m.state}
                </span>
                <button className="repo-action-btn delete-btn" onClick={() => handleDelete(m._id)}>Delete</button>
              </div>
            </div>
          </div>
        ))}
        {milestones.length === 0 && <div>No milestones found.</div>}
      </div>
    </div>
  );
};

export default RepoMilestones;
