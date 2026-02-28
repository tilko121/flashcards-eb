import { useReducer, useCallback, useRef } from 'react';
import { progressApi } from '../api/progress.api.js';
import { decksApi } from '../api/decks.api.js';

const DEFAULT_SETTINGS = {
  again_days: 1,   again_unit: 'days',
  hard_days:  null, hard_unit:  'days',
  good_days:  null, good_unit:  'days',
  easy_days:  null, easy_unit:  'days',
  max_interval_days: 365,
};

// Convert a value + unit to fractional days
function toDays(value, unit) {
  const v = value ?? 1;
  if (unit === 'minutes') return v / (24 * 60);
  if (unit === 'hours')   return v / 24;
  return v;
}

// Map the again interval to a queue insertion index.
// Short intervals (minutes) → near front; 1 day → end of queue.
function againInsertIndex(settings, queueLength) {
  const days = toDays(settings.again_days, settings.again_unit);
  const ratio = Math.min(1, days); // 1 day or more = end of queue
  return Math.max(1, Math.round(ratio * queueLength));
}

const initial = {
  phase: 'idle',   // idle | loading | reviewing | answered | done
  current: null,
  queue: [],
  flipped: false,
  stats: { correct: 0, wrong: 0, total: 0 },
  sessionTotal: 0,
  settings: DEFAULT_SETTINGS,
  error: '',
};

function reducer(state, action) {
  switch (action.type) {
    case 'LOADING':
      return { ...state, phase: 'loading', error: '' };

    case 'START': {
      const [first, ...rest] = action.cards;
      return {
        ...state,
        phase: 'reviewing',
        current: first,
        queue: rest,
        flipped: false,
        stats: { correct: 0, wrong: 0, total: 0 },
        sessionTotal: action.cards.length,
        settings: action.settings ?? DEFAULT_SETTINGS,
        error: '',
      };
    }

    case 'EMPTY':
      return { ...state, phase: 'done', current: null, queue: [], sessionTotal: 0 };

    case 'FLIP':
      return { ...state, flipped: true, phase: 'answered' };

    case 'NEXT': {
      const { newQueue, isCorrect } = action;
      const newStats = {
        correct: state.stats.correct + (isCorrect ? 1 : 0),
        wrong:   state.stats.wrong   + (isCorrect ? 0 : 1),
        total:   state.stats.total   + 1,
      };
      if (newQueue.length === 0) {
        return { ...state, phase: 'done', current: null, queue: [], stats: newStats };
      }
      return {
        ...state,
        phase: 'reviewing',
        current: newQueue[0],
        queue: newQueue.slice(1),
        flipped: false,
        stats: newStats,
      };
    }

    case 'ERROR':
      return { ...state, error: action.msg, phase: state.phase === 'loading' ? 'idle' : state.phase };

    default:
      return state;
  }
}

export function useStudy(deckId) {
  const [state, dispatch] = useReducer(reducer, initial);
  const submitting = useRef(false);

  const startSession = useCallback(async () => {
    dispatch({ type: 'LOADING' });
    try {
      const [due, deck] = await Promise.all([
        deckId ? progressApi.getDueByDeck(deckId) : progressApi.getDue(),
        deckId ? decksApi.get(deckId) : Promise.resolve(null),
      ]);
      const settings = deck
        ? {
            again_days: deck.again_days, again_unit: deck.again_unit ?? 'days',
            hard_days:  deck.hard_days,  hard_unit:  deck.hard_unit  ?? 'days',
            good_days:  deck.good_days,  good_unit:  deck.good_unit  ?? 'days',
            easy_days:  deck.easy_days,  easy_unit:  deck.easy_unit  ?? 'days',
            max_interval_days: deck.max_interval_days,
          }
        : DEFAULT_SETTINGS;
      if (due.length > 0) {
        dispatch({ type: 'START', cards: due, settings });
      } else {
        dispatch({ type: 'EMPTY' });
      }
    } catch {
      dispatch({ type: 'ERROR', msg: 'Failed to load cards. Please try again.' });
    }
  }, [deckId]);

  const flip = useCallback(() => {
    if (state.phase === 'reviewing') dispatch({ type: 'FLIP' });
  }, [state.phase]);

  const submitRating = useCallback(async (quality) => {
    if (submitting.current || state.phase !== 'answered') return;
    submitting.current = true;
    const card = state.current;
    const currentQueue = state.queue;
    try {
      await progressApi.submitReview(card.id, quality);

      let newQueue = [...currentQueue];

      if (quality < 3 && currentQueue.length > 0) {
        // Re-queue on Again whenever there are other cards remaining.
        // Position is derived from the again interval: short = near front, 1 day = end.
        const insertAt = againInsertIndex(state.settings, currentQueue.length);
        newQueue.splice(insertAt, 0, card);
      }

      dispatch({ type: 'NEXT', newQueue, isCorrect: quality >= 3 });
    } catch {
      dispatch({ type: 'ERROR', msg: 'Failed to save review. Please try again.' });
    } finally {
      submitting.current = false;
    }
  }, [state.phase, state.current, state.queue, state.settings]);

  return {
    phase: state.phase,
    currentCard: state.current,
    queue: state.queue,
    flipped: state.flipped,
    stats: state.stats,
    sessionTotal: state.sessionTotal,
    settings: state.settings,
    error: state.error,
    startSession,
    flip,
    submitRating,
  };
}
