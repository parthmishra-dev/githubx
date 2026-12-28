import apiClient from './apiClient';

export const createTeam = (data) => apiClient.post('/api/teams/create', data);
export const getAllTeams = () => apiClient.get('/api/teams/list/all');
export const getTeamById = (id) => apiClient.get(`/api/teams/${id}`);
export const updateTeam = (id, data) => apiClient.put(`/api/teams/update/${id}`, data);
export const deleteTeam = (id) => apiClient.delete(`/api/teams/delete/${id}`);
export const getOrganizationTeams = (orgId) => apiClient.get(`/api/organizations/teams/${orgId}`);
export const getTeamMembers = (id) => apiClient.get(`/api/teams/${id}/members`);
export const addTeamMember = (id, data) => apiClient.post(`/api/teams/${id}/members`, data);
export const removeTeamMember = (id, userId) => apiClient.delete(`/api/teams/${id}/members/${userId}`);
export const getTeamRepositories = (id) => apiClient.get(`/api/teams/${id}/repositories`);
export const assignTeamRepository = (teamId, repositoryId, data) => apiClient.post(`/api/teams/${teamId}/repositories/${repositoryId}`, data);
