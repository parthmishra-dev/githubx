import apiClient from "./apiClient";

export const createFile = (data) => apiClient.post("/api/files/create", data);
export const createFolder = (data) => apiClient.post("/api/files/folder", data);

export const readFile = ({ repoId, branch = "main", filePath }) =>
  apiClient.get(`/api/files/${repoId}/${branch}`, {
    params: { path: filePath },
  });

export const updateFile = (data) => apiClient.put("/api/files/update", data);

export const deleteFile = ({ repoId, branch = "main", filePath }) =>
  apiClient.delete(`/api/files/${repoId}/${branch}`, {
    params: { path: filePath },
  });
