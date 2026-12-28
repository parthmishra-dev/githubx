import React, { useState, useEffect } from "react";
import { getLabels, createLabel, deleteLabel } from "../../api/label.api";
import toast from "react-hot-toast";

const RepoLabels = ({ repoId }) => {
  const [labels, setLabels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [color, setColor] = useState("#ff0000");
  const [description, setDescription] = useState("");

  const fetchLabels = async () => {
    try {
      const res = await getLabels(repoId);
      const unwrapped = res.data.data || res.data;
      setLabels(unwrapped.labels || []);
    } catch {
      toast.error("Failed to fetch labels");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (repoId) fetchLabels();
  }, [repoId]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createLabel({ repositoryId: repoId, name, color, description });
      toast.success("Label created");
      setName("");
      setColor("#ff0000");
      setDescription("");
      fetchLabels();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create label");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteLabel(id);
      toast.success("Label deleted");
      fetchLabels();
    } catch {
      toast.error("Failed to delete label");
    }
  };

  if (loading) return <div>Loading labels...</div>;

  return (
    <div>
      <div style={{ marginBottom: "20px", background: "var(--surface-color)", padding: "16px", borderRadius: "8px" }}>
        <h3>New Label</h3>
        <form onSubmit={handleCreate} style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
          <input type="text" placeholder="Label name" value={name} onChange={(e) => setName(e.target.value)} required style={{ padding: "8px", borderRadius: "4px", border: "1px solid var(--border-color)", background: "transparent", color: "var(--text-color)" }} />
          <input type="color" value={color} onChange={(e) => setColor(e.target.value)} style={{ padding: "0", width: "40px", height: "35px", borderRadius: "4px", border: "none" }} />
          <input type="text" placeholder="Description (optional)" value={description} onChange={(e) => setDescription(e.target.value)} style={{ flex: 1, padding: "8px", borderRadius: "4px", border: "1px solid var(--border-color)", background: "transparent", color: "var(--text-color)" }} />
          <button type="submit" className="repo-action-btn">Create</button>
        </form>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {labels.map((lbl) => (
          <div key={lbl._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px", background: "var(--surface-color)", borderRadius: "8px", border: "1px solid var(--border-color)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <span style={{ backgroundColor: lbl.color, color: "#fff", padding: "4px 8px", borderRadius: "12px", fontSize: "12px", fontWeight: "bold", textShadow: "0px 1px 2px rgba(0,0,0,0.5)" }}>
                {lbl.name}
              </span>
              <span style={{ color: "var(--text-secondary)", fontSize: "14px" }}>{lbl.description}</span>
            </div>
            <button className="repo-action-btn delete-btn" onClick={() => handleDelete(lbl._id)}>Delete</button>
          </div>
        ))}
        {labels.length === 0 && <div>No labels found.</div>}
      </div>
    </div>
  );
};

export default RepoLabels;
