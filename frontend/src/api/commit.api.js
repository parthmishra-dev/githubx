import apiClient from "./apiClient";

export const getCommits = (repoId) => apiClient.get(`/api/commits/history/${repoId}`);
export const createCommit = (data) => apiClient.post("/api/commits/create", data);
