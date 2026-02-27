import { useState, useCallback } from 'react';
import { progressApi } from '../api/progress.api.js';

export function useStudy(deckId) {
  const [cards, setCards] = useState([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [phase, setPhase] = useState('idle'); // idle | loading | reviewing | answered | done
  const [stats, setStats] = useState({ correct: 0, total: 0 });
  const [error, setError] = useState('');

  const startSession = useCallback(async () => {
    setPhase('loading');
    setError('');
    try {
      const due = deckId
        ? await progressApi.getDueByDeck(deckId)
        : await progressApi.getDue();
      setCards(due);
      setIndex(0);
      setFlipped(false);
      setStats({ correct: 0, total: 0 });
      setPhase(due.length > 0 ? 'reviewing' : 'done');
    } catch {
      setError('Failed to load cards. Please try again.');
      setPhase('idle');
    }
  }, [deckId]);

  const flip = useCallback(() => {
    setFlipped(true);
    setPhase('answered');
  }, []);

  const submitRating = useCallback(async (quality) => {
    const card = cards[index];
    try {
      await progressApi.submitReview(card.id, quality);
      setStats((s) => ({
        correct: s.correct + (quality >= 3 ? 1 : 0),
        total: s.total + 1,
      }));
      const next = index + 1;
      if (next >= cards.length) {
        setPhase('done');
      } else {
        setIndex(next);
        setFlipped(false);
        setPhase('reviewing');
      }
    } catch {
      setError('Failed to save review. Please try again.');
    }
  }, [cards, index]);

  const currentCard = cards[index] ?? null;

  return { phase, currentCard, cards, index, flipped, stats, error, startSession, flip, submitRating };
}
