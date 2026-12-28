import apiClient from './apiClient';

export const createRepo       = (data)   => apiClient.post('/api/repos/repo/create', data);
export const getAllRepos       = ()        => apiClient.get('/api/repos/repo/all');
export const getUserRepos     = (userId)  => apiClient.get(`/api/repos/repo/user/${userId}`);
export const getRepoById      = (id)      => apiClient.get(`/api/repos/repo/${id}`);
export const getRepositoryTree = (id, branch = 'main') => apiClient.get(`/api/repos/repo/${id}/tree`, { params: { branch } });
export const getRepoByName    = (name)    => apiClient.get(`/api/repos/repo/name/${name}`);
export const updateRepo       = (id, data)=> apiClient.put(`/api/repos/repo/update/${id}`, data);
export const starRepo         = (id)      => apiClient.post(`/api/repos/repo/star/${id}`, {});
export const forkRepo         = (id)      => apiClient.post(`/api/repos/repo/fork/${id}`, {});
export const deleteRepo       = (id)      => apiClient.delete(`/api/repos/repo/delete/${id}`);
export const toggleVisibility = (id)      => apiClient.patch(`/api/repos/repo/visibility/${id}`);

export const getRepoStats     = (id)      => apiClient.get(`/api/repos/repo/${id}/stats`);
export const archiveRepo      = (id)      => apiClient.post(`/api/repos/repo/archive/${id}`);
export const transferRepo     = (id, data)=> apiClient.post(`/api/repos/repo/transfer/${id}`, data);

export const getRepoTemplates = async (id) => {
  return await apiClient.get(`/api/repos/repo/${id}/templates`);
};
