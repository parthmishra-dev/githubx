import apiClient from "./apiClient";

export const getBranches = (repositoryId) => apiClient.get(`/api/branches/repository/${repositoryId}`);
export const createBranch = (data) => apiClient.post("/api/branches/create", data);
export const deleteBranch = (branchId) => apiClient.delete(`/api/branches/${branchId}`);
