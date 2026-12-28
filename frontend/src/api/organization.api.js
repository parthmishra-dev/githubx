import apiClient from './apiClient';

export const createOrganization = (data) => apiClient.post('/api/organizations/create', data);
export const getAllOrganizations = () => apiClient.get('/api/organizations/list/all');
export const getOrganizationById = (id) => apiClient.get(`/api/organizations/${id}`);
export const updateOrganization = (id, data) => apiClient.put(`/api/organizations/update/${id}`, data);
export const deleteOrganization = (id) => apiClient.delete(`/api/organizations/delete/${id}`);
export const getOrganizationMembers = (id) => apiClient.get(`/api/organizations/${id}/members`);
export const addOrganizationMember = (id, data) => apiClient.post(`/api/organizations/${id}/members`, data);
export const removeOrganizationMember = (id, userId) => apiClient.delete(`/api/organizations/${id}/members/${userId}`);
export const getOrganizationRepositories = (id) => apiClient.get(`/api/organizations/${id}/repositories`);
export const getOrganizationActivity = (id) => apiClient.get(`/api/organizations/${id}/activity`);
export const getPendingInvitations = () => apiClient.get('/api/organizations/invitations/pending');
export const acceptOrganizationInvitation = (id) => apiClient.post(`/api/organizations/invitation/accept/${id}`);
export const rejectOrganizationInvitation = (id) => apiClient.post(`/api/organizations/invitation/reject/${id}`);
