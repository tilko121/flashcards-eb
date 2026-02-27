import { api } from './client.js';

export const progressApi = {
  getDue: () => api.get('/progress').then((r) => r.data),
  getDueByDeck: (deckId) => api.get(`/progress/decks/${deckId}`).then((r) => r.data),
  submitReview: (cardId, quality) =>
    api.post('/progress/review', { cardId, quality }).then((r) => r.data),
  getStats: () => api.get('/progress/stats').then((r) => r.data),
};
