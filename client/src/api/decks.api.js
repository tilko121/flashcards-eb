import { api } from './client.js';

export const decksApi = {
  list: ({ page = 1, limit = 20, q = '' } = {}) => {
    const params = new URLSearchParams({ page, limit });
    if (q) params.set('q', q);
    return api.get(`/decks?${params}`).then((r) => r.data);
  },
  get: (id) => api.get(`/decks/${id}`).then((r) => r.data),
  create: (data) => api.post('/decks', data).then((r) => r.data),
  update: (id, data) => api.put(`/decks/${id}`, data).then((r) => r.data),
  delete: (id) => api.delete(`/decks/${id}`),
  clone: (id) => api.post(`/decks/${id}/clone`).then((r) => r.data),
  updateSettings: (id, data) => api.patch(`/decks/${id}/settings`, data).then((r) => r.data),

  listCards: (deckId, { page = 1, limit = 50 } = {}) =>
    api.get(`/decks/${deckId}/cards?page=${page}&limit=${limit}`).then((r) => r.data),
  createCard: (deckId, data) => api.post(`/decks/${deckId}/cards`, data).then((r) => r.data),
  updateCard: (deckId, cardId, data) =>
    api.put(`/decks/${deckId}/cards/${cardId}`, data).then((r) => r.data),
  deleteCard: (deckId, cardId) => api.delete(`/decks/${deckId}/cards/${cardId}`),

  uploadCardImage: (deckId, cardId, file) => {
    const form = new FormData();
    form.append('image', file);
    return api.post(`/decks/${deckId}/cards/${cardId}/image`, form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data);
  },

  importCards: (deckId, formData) =>
    api.post(`/decks/${deckId}/import`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data),

  exportJson: async (deckId) => {
    const res = await api.get(`/decks/${deckId}/export/json`, { responseType: 'blob' });
    downloadBlob(res.data, `deck-${deckId}.json`);
  },

  exportCsv: async (deckId) => {
    const res = await api.get(`/decks/${deckId}/export/csv`, { responseType: 'blob' });
    downloadBlob(res.data, `deck-${deckId}.csv`);
  },
};

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
