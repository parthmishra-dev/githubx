import apiClient from './apiClient';

export const createIssue  = (data)         => apiClient.post('/api/issues/create', data);
export const getAllIssues  = ()             => apiClient.get('/api/issues/all');
export const getIssueById = (id)           => apiClient.get(`/api/issues/${id}`);
export const updateIssue  = (id, data)     => apiClient.put(`/api/issues/update/${id}`, data);
export const deleteIssue  = (id)           => apiClient.delete(`/api/issues/delete/${id}`);
export const changeIssueStatus = (id, status) => apiClient.patch(`/api/issues/status/${id}`, { status });
export const closeIssue = (id) => apiClient.patch(`/api/issues/close/${id}`);
export const reopenIssue = (id) => apiClient.patch(`/api/issues/reopen/${id}`);
export const addComment   = (id, text)     => apiClient.post(`/api/issues/comment/${id}`, { text });
export const toggleLabel  = (id, label)    => apiClient.post(`/api/issues/label/${id}`, { label });
export const getRepositoryIssues = (repoId) => apiClient.get(`/api/issues/repository/${repoId}`);
export const getIssueComments = (id)       => apiClient.get(`/api/issues/comment/${id}`);
