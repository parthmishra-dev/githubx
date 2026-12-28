import apiClient from './apiClient';

export const createDeployment = async (repositoryId, data) => {
  return await apiClient.post(`/api/cloud/deployments/create/${repositoryId}`, data);
};

export const getDeploymentHistory = async (repositoryId) => {
  return await apiClient.get(`/api/cloud/deployments/history/${repositoryId}`);
};

export const getDeployment = async (deploymentId) => {
  return await apiClient.get(`/api/cloud/deployments/${deploymentId}`);
};

export const getBuildLogs = async (deploymentId) => {
  return await apiClient.get(`/api/cloud/deployments/logs/${deploymentId}`);
};

export const rollbackDeployment = async (deploymentId) => {
  return await apiClient.post(`/api/cloud/deployments/rollback/${deploymentId}`);
};

export const redeploy = async (deploymentId) => {
  return await apiClient.post(`/api/cloud/deployments/redeploy/${deploymentId}`);
};
