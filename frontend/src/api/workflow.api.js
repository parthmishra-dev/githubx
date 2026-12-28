import apiClient from "./apiClient";

export const createWorkflow = (data) => {
  return apiClient.post("/api/workflows/create", data);
};

export const executeWorkflow = (workflowId) => {
  return apiClient.post(`/api/workflows/execute/${workflowId}`);
};

export const cancelWorkflow = (workflowId) => {
  return apiClient.post(`/api/workflows/cancel/${workflowId}`);
};

export const getWorkflowById = (workflowId) => {
  return apiClient.get(`/api/workflows/${workflowId}`);
};

export const getRepositoryWorkflows = (repositoryId) => {
  return apiClient.get(`/api/workflows/repository/${repositoryId}`);
};
