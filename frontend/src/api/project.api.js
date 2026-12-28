import apiClient from './apiClient';

export const createProject = (data) => apiClient.post('/api/projects/create', data);
export const getAllProjects = () => apiClient.get('/api/projects/list/all');
export const getProjectById = (id) => apiClient.get(`/api/projects/${id}`);
export const updateProject = (id, data) => apiClient.put(`/api/projects/update/${id}`, data);
export const deleteProject = (id) => apiClient.delete(`/api/projects/delete/${id}`);
export const getRepositoryProjects = (repoId) => apiClient.get(`/api/projects/repository/${repoId}`);
export const getOrganizationProjects = (orgId) => apiClient.get(`/api/projects/organization/${orgId}`);
export const getProjectBoard = (projectId) => apiClient.get(`/api/projects/${projectId}/board`);
export const createProjectColumn = (projectId, data) => apiClient.post(`/api/projects/${projectId}/columns`, data);
export const createProjectCard = (projectId, columnId, data) => apiClient.post(`/api/projects/${projectId}/columns/${columnId}/cards`, data);
export const moveProjectCard = (cardId, data) => apiClient.patch(`/api/projects/cards/${cardId}/move`, data);
export const addProjectCardComment = (cardId, data) => apiClient.post(`/api/projects/cards/${cardId}/comments`, data);

export const updateProjectColumn = (columnId, data) => apiClient.put(`/api/projects/columns/${columnId}`, data);
export const deleteProjectColumn = (columnId) => apiClient.delete(`/api/projects/columns/${columnId}`);
export const updateProjectCard = (cardId, data) => apiClient.put(`/api/projects/cards/${cardId}`, data);
export const deleteProjectCard = (cardId) => apiClient.delete(`/api/projects/cards/${cardId}`);
