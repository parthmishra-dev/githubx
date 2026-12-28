import apiClient from './apiClient';

/**
 * Trigger a new AI architecture analysis for the repository
 * @param {string} repositoryId 
 */
export const analyzeArchitecture = async (repositoryId) => {
  const response = await apiClient.post(`/architectureReview/analyze/${repositoryId}`);
  return response.data;
};

/**
 * Get the latest architecture report for the repository
 * @param {string} repositoryId 
 */
export const getArchitectureReport = async (repositoryId) => {
  const response = await apiClient.get(`/architectureReview/report/${repositoryId}`);
  return response.data;
};
