import { getDb } from '../config/database.js';
import { AppError } from '../utils/errors.js';
import { sm2 } from '../utils/sm2.js';

export function getDueCards(userId, deckId = null) {
  const db = getDb();
  const now = new Date().toISOString();

  let query = `
    SELECT c.*, d.title as deck_title,
      COALESCE(p.due_date, ?) as due_date,
      COALESCE(p.repetitions, 0) as repetitions,
      COALESCE(p.ease_factor, 2.5) as ease_factor,
      COALESCE(p.interval_days, 1) as interval_days,
      COALESCE(p.total_reviews, 0) as total_reviews,
      COALESCE(p.correct_count, 0) as correct_count
    FROM cards c
    JOIN decks d ON d.id = c.deck_id
    LEFT JOIN user_progress p ON p.card_id = c.id AND p.user_id = ?
    WHERE COALESCE(p.due_date, ?) <= ?
  `;
  const params = [now, userId, now, now];

  if (deckId) {
    query += ' AND c.deck_id = ?';
    params.push(deckId);
  }

  query += ' ORDER BY COALESCE(p.due_date, ?) ASC';
  params.push(now);

  return db.prepare(query).all(...params);
}

export function submitReview(userId, cardId, quality) {
  if (quality < 0 || quality > 5) throw new AppError('Quality must be 0–5', 400);

  const db = getDb();
  const card = db.prepare('SELECT id, deck_id FROM cards WHERE id = ?').get(cardId);
  if (!card) throw new AppError('Card not found', 404);

  // Fetch deck study settings to pass to SM-2
  const deck = db.prepare(
    'SELECT again_days, again_unit, hard_days, hard_unit, good_days, good_unit, easy_days, easy_unit, max_interval_days FROM decks WHERE id = ?'
  ).get(card.deck_id);
  const settings = {
    again_days:        deck?.again_days        ?? 1,
    again_unit:        deck?.again_unit        ?? 'days',
    hard_days:         deck?.hard_days         ?? null,
    hard_unit:         deck?.hard_unit         ?? 'days',
    good_days:         deck?.good_days         ?? null,
    good_unit:         deck?.good_unit         ?? 'days',
    easy_days:         deck?.easy_days         ?? null,
    easy_unit:         deck?.easy_unit         ?? 'days',
    max_interval_days: deck?.max_interval_days ?? 365,
  };

  const existing = db.prepare(
    'SELECT * FROM user_progress WHERE user_id = ? AND card_id = ?'
  ).get(userId, cardId);

  const current = existing ?? { repetitions: 0, ease_factor: 2.5, interval_days: 1 };
  const updated = sm2(
    {
      repetitions: current.repetitions,
      easeFactor: current.ease_factor,
      intervalDays: current.interval_days,
    },
    quality,
    settings
  );

  if (existing) {
    db.prepare(`
      UPDATE user_progress SET
        repetitions = ?,
        ease_factor = ?,
        interval_days = ?,
        due_date = ?,
        last_reviewed = strftime('%Y-%m-%dT%H:%M:%SZ','now'),
        total_reviews = total_reviews + 1,
        correct_count = correct_count + ?
      WHERE user_id = ? AND card_id = ?
    `).run(
      updated.repetitions, updated.easeFactor, updated.intervalDays,
      updated.dueDate, quality >= 3 ? 1 : 0,
      userId, cardId
    );
  } else {
    db.prepare(`
      INSERT INTO user_progress
        (user_id, card_id, repetitions, ease_factor, interval_days, due_date, last_reviewed, total_reviews, correct_count)
      VALUES (?, ?, ?, ?, ?, ?, strftime('%Y-%m-%dT%H:%M:%SZ','now'), 1, ?)
    `).run(
      userId, cardId, updated.repetitions, updated.easeFactor,
      updated.intervalDays, updated.dueDate, quality >= 3 ? 1 : 0
    );
  }

  // Update streak
  const todayStr = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  const user = db.prepare(
    'SELECT current_streak, longest_streak, last_study_date FROM users WHERE id = ?'
  ).get(userId);

  if (user) {
    const lastDate = user.last_study_date ? user.last_study_date.slice(0, 10) : null;
    let newStreak = user.current_streak;

    if (lastDate === todayStr) {
      // Already studied today — no change
    } else {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      if (lastDate === yesterday) {
        newStreak += 1;
      } else {
        newStreak = 1; // streak broken
      }
      const newLongest = Math.max(user.longest_streak, newStreak);
      db.prepare(`
        UPDATE users SET
          current_streak = ?,
          longest_streak = ?,
          last_study_date = ?
        WHERE id = ?
      `).run(newStreak, newLongest, todayStr, userId);
    }
  }

  return updated;
}

export function getStats(userId) {
  const db = getDb();
  const now = new Date().toISOString();

  const total = db.prepare(
    'SELECT COUNT(*) as count FROM user_progress WHERE user_id = ?'
  ).get(userId);

  const mastered = db.prepare(
    'SELECT COUNT(*) as count FROM user_progress WHERE user_id = ? AND interval_days >= 21'
  ).get(userId);

  const dueToday = db.prepare(
    'SELECT COUNT(*) as count FROM user_progress WHERE user_id = ? AND due_date <= ?'
  ).get(userId, now);

  const newCards = db.prepare(`
    SELECT COUNT(*) as count FROM cards c
    WHERE NOT EXISTS (
      SELECT 1 FROM user_progress p WHERE p.card_id = c.id AND p.user_id = ?
    )
  `).get(userId);

  const user = db.prepare(
    'SELECT current_streak, longest_streak, last_study_date FROM users WHERE id = ?'
  ).get(userId);

  return {
    totalReviewed: total.count,
    mastered: mastered.count,
    dueToday: dueToday.count,
    newCards: newCards.count,
    currentStreak: user?.current_streak ?? 0,
    longestStreak: user?.longest_streak ?? 0,
  };
}
