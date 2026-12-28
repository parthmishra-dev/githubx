import apiClient from "./apiClient";

export const createMilestone = async (data) => {
  return await apiClient.post("/api/milestones", data);
};

export const getMilestones = async (repositoryId) => {
  return await apiClient.get(`/api/milestones/repository/${repositoryId}`);
};

export const updateMilestone = async (id, data) => {
  return await apiClient.put(`/api/milestones/${id}`, data);
};

export const deleteMilestone = async (id) => {
  return await apiClient.delete(`/api/milestones/${id}`);
};
