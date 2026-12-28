import React, { useState, useEffect } from "react";
import { getFilters, saveFilter, deleteFilter } from "../../api/filter.api";
import toast from "react-hot-toast";

const RepoFilters = ({ repoId, onApplyFilter }) => {
  const [filters, setFilters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  // This is a simple implementation: we just allow string queries for now.
  const [queryString, setQueryString] = useState("");

  const fetchFilters = async () => {
    try {
      const res = await getFilters(repoId);
      const unwrapped = res.data.data || res.data;
      setFilters(unwrapped.filters || []);
    } catch {
      toast.error("Failed to fetch filters");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (repoId) fetchFilters();
  }, [repoId]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await saveFilter({ repositoryId: repoId, name, query: { q: queryString } });
      toast.success("Filter saved");
      setName("");
      setQueryString("");
      fetchFilters();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to save filter");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteFilter(id);
      toast.success("Filter deleted");
      fetchFilters();
    } catch {
      toast.error("Failed to delete filter");
    }
  };

  if (loading) return <div>Loading filters...</div>;

  return (
    <div>
      <div style={{ marginBottom: "20px", background: "var(--surface-color)", padding: "16px", borderRadius: "8px" }}>
        <h3>Save Filter</h3>
        <form onSubmit={handleSave} style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
          <input type="text" placeholder="Filter Name (e.g. My Open Bugs)" value={name} onChange={(e) => setName(e.target.value)} required style={{ flex: 1, padding: "8px", borderRadius: "4px", border: "1px solid var(--border-color)", background: "transparent", color: "var(--text-color)" }} />
          <input type="text" placeholder="Query string (e.g. status:open)" value={queryString} onChange={(e) => setQueryString(e.target.value)} required style={{ flex: 2, padding: "8px", borderRadius: "4px", border: "1px solid var(--border-color)", background: "transparent", color: "var(--text-color)" }} />
          <button type="submit" className="repo-action-btn">Save Filter</button>
        </form>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {filters.map((f) => (
          <div key={f._id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px", background: "var(--surface-color)", borderRadius: "8px", border: "1px solid var(--border-color)" }}>
            <div>
              <span style={{ fontWeight: "bold", marginRight: "12px" }}>{f.name}</span>
              <span style={{ color: "var(--text-secondary)", fontSize: "14px", fontFamily: "monospace", background: "var(--bg-color)", padding: "4px 8px", borderRadius: "4px" }}>
                {f.query?.q}
              </span>
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button className="repo-action-btn" onClick={() => onApplyFilter(f.query?.q)}>Apply</button>
              <button className="repo-action-btn delete-btn" onClick={() => handleDelete(f._id)}>Delete</button>
            </div>
          </div>
        ))}
        {filters.length === 0 && <div>No saved filters found.</div>}
      </div>
    </div>
  );
};

export default RepoFilters;
