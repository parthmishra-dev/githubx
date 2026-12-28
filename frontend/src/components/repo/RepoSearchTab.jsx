import React, { useState } from "react";
import apiClient from "../../api/apiClient";

const RepoSearchTab = ({ repoId }) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState({ code: [], commits: [], branches: [] });
  const [loading, setLoading] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true);

    try {
      const [codeRes, commitsRes, branchesRes] = await Promise.all([
        apiClient.get(`/api/search/code?q=${query}&repositoryId=${repoId}`),
        apiClient.get(`/api/search/commits?q=${query}&repositoryId=${repoId}`),
        apiClient.get(`/api/search/branches?q=${query}&repositoryId=${repoId}`),
      ]);

      setResults({
        code: codeRes.data.data?.code || codeRes.data.code || [],
        commits: commitsRes.data.data?.commits || commitsRes.data.commits || [],
        branches: branchesRes.data.data?.branches || branchesRes.data.branches || [],
      });
    } catch (error) {
      console.error("Search failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="repo-section" style={{ padding: '24px', background: 'var(--bg-primary)' }}>
      <div className="section-header" style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '600', color: 'var(--text-primary)' }}>Repository Search</h2>
      </div>

      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '12px', paddingBottom: '24px', borderBottom: '1px solid var(--border-color)' }}>
        <input
          type="text"
          className="premium-search"
          placeholder="Search files, commits, branches..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{ flex: 1, padding: '12px 16px', background: 'var(--surface-color)', border: '1px solid var(--border-color)', borderRadius: '8px', color: 'var(--text-primary)', fontSize: '15px' }}
        />
        <button type="submit" className="repo-action-btn" disabled={loading} style={{ padding: '0 24px', borderRadius: '8px', background: 'var(--success)', color: 'white', fontWeight: '600', border: 'none', cursor: 'pointer' }}>
          {loading ? "Searching..." : "Search"}
        </button>
      </form>

      {query && !loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '32px', paddingTop: '24px' }}>
          
          {/* Commits */}
          {results.commits.length > 0 && (
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', color: 'var(--text-primary)' }}>Commits</h3>
              <div style={{ background: 'var(--surface-color)', padding: '0', borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
                {results.commits.map((commit, idx) => (
                  <div key={commit._id} style={{ padding: '16px 20px', borderBottom: idx < results.commits.length - 1 ? '1px solid var(--border-color)' : 'none', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <strong style={{ fontSize: '15px', color: 'var(--text-primary)' }}>{commit.message}</strong>
                    <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>By <span style={{ color: 'var(--text-primary)' }}>{commit.author?.username}</span></div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Branches */}
          {results.branches.length > 0 && (
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', color: 'var(--text-primary)' }}>Branches</h3>
              <div style={{ background: 'var(--surface-color)', padding: '0', borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
                {results.branches.map((branch, idx) => (
                  <div key={branch._id} style={{ padding: '16px 20px', borderBottom: idx < results.branches.length - 1 ? '1px solid var(--border-color)' : 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ color: 'var(--primary)' }}>🌿</span> 
                    <strong style={{ fontSize: '15px', color: 'var(--text-primary)' }}>{branch.name}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Code/Files */}
          {results.code.length > 0 && (
            <div>
              <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '16px', color: 'var(--text-primary)' }}>Files & Code</h3>
              <div style={{ background: 'var(--surface-color)', padding: '0', borderRadius: '12px', border: '1px solid var(--border-color)', overflow: 'hidden' }}>
                {results.code.map((file, idx) => (
                  <div key={idx} style={{ padding: '16px 20px', borderBottom: idx < results.code.length - 1 ? '1px solid var(--border-color)' : 'none', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>📄</span> 
                    <strong style={{ fontSize: '15px', color: 'var(--primary)' }}>{file.path || file.name}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          {results.code.length === 0 && results.commits.length === 0 && results.branches.length === 0 && (
            <div style={{ padding: '48px 0', textAlign: 'center', color: 'var(--text-secondary)' }}>
              <p style={{ fontSize: '16px' }}>No results found for "{query}"</p>
            </div>
          )}

        </div>
      )}
    </div>
  );
};

export default RepoSearchTab;
