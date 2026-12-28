import apiClient from "./apiClient";

export const createLabel = async (data) => {
  return await apiClient.post("/api/labels", data);
};

export const getLabels = async (repositoryId) => {
  return await apiClient.get(`/api/labels/repository/${repositoryId}`);
};

export const updateLabel = async (id, data) => {
  return await apiClient.put(`/api/labels/${id}`, data);
};

export const deleteLabel = async (id) => {
  return await apiClient.delete(`/api/labels/${id}`);
};
