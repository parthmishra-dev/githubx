import apiClient from "./apiClient";

export const saveFilter = async (data) => {
  return await apiClient.post("/api/filters", data);
};

export const getFilters = async (repositoryId) => {
  return await apiClient.get(`/api/filters/repository/${repositoryId}`);
};

export const deleteFilter = async (id) => {
  return await apiClient.delete(`/api/filters/${id}`);
};
