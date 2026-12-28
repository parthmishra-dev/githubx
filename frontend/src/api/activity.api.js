import apiClient from "./apiClient";

export const getRepositoryActivity = async (repoId) => {
  const response = await apiClient.get(`/api/activity/repository/${repoId}`);
  return response.data;
};

export const getUserActivity = async (userId) => {
  const response = await apiClient.get(`/api/activity${userId ? `?userId=${userId}` : ''}`);
  return response.data;
};
