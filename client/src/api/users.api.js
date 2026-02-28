import { api } from './client.js';

export const usersApi = {
  list: () => api.get('/users').then((r) => r.data),
  create: (data) => api.post('/users', data).then((r) => r.data),
  updateRole: (id, role) => api.patch(`/users/${id}/role`, { role }).then((r) => r.data),
  resetPassword: (id, password) => api.patch(`/users/${id}/password`, { password }),
  delete: (id) => api.delete(`/users/${id}`),
};
