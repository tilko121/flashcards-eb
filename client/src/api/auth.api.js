import { api } from './client.js';

export const authApi = {
  login: (email, password) => api.post('/auth/login', { email, password }).then((r) => r.data),
  register: (username, email, password) =>
    api.post('/auth/register', { username, email, password }).then((r) => r.data),
  me: () => api.get('/auth/me').then((r) => r.data),
};
