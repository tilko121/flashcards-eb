import { getDb } from '../config/database.js';
import { AppError } from '../utils/errors.js';

function parseCard(card) {
  return { ...card, tags: JSON.parse(card.tags ?? '[]') };
}

export function listCards(deckId, { page = 1, limit = 50 } = {}) {
  const db = getDb();
  const deck = db.prepare('SELECT id FROM decks WHERE id = ?').get(deckId);
  if (!deck) throw new AppError('Deck not found', 404);

  const offset = (page - 1) * limit;

  const totalRow = db.prepare(
    'SELECT COUNT(*) as count FROM cards WHERE deck_id = ?'
  ).get(deckId);
  const total = totalRow.count;

  const cards = db.prepare(`
    SELECT c.*, u.username as creator
    FROM cards c
    LEFT JOIN users u ON u.id = c.created_by
    WHERE c.deck_id = ?
    ORDER BY c.created_at ASC
    LIMIT ? OFFSET ?
  `).all(deckId, limit, offset).map(parseCard);

  return { data: cards, total, page, limit, pages: Math.ceil(total / limit) };
}

export function getCard(deckId, cardId) {
  const db = getDb();
  const card = db.prepare(
    'SELECT * FROM cards WHERE id = ? AND deck_id = ?'
  ).get(cardId, deckId);
  if (!card) throw new AppError('Card not found', 404);
  return parseCard(card);
}

export function createCard({ deckId, front, back, hint, tags, userId }) {
  const db = getDb();
  const deck = db.prepare('SELECT id FROM decks WHERE id = ?').get(deckId);
  if (!deck) throw new AppError('Deck not found', 404);

  const result = db.prepare(`
    INSERT INTO cards (deck_id, front, back, hint, tags, created_by)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(deckId, front, back, hint ?? '', JSON.stringify(tags ?? []), userId);

  return getCard(deckId, Number(result.lastInsertRowid));
}

export function updateCard(deckId, cardId, { front, back, hint, tags }) {
  const db = getDb();
  const card = db.prepare('SELECT id FROM cards WHERE id = ? AND deck_id = ?').get(cardId, deckId);
  if (!card) throw new AppError('Card not found', 404);

  const fields = [];
  const values = [];
  if (front !== undefined) { fields.push('front = ?'); values.push(front); }
  if (back !== undefined) { fields.push('back = ?'); values.push(back); }
  if (hint !== undefined) { fields.push('hint = ?'); values.push(hint); }
  if (tags !== undefined) { fields.push('tags = ?'); values.push(JSON.stringify(tags)); }
  fields.push("updated_at = strftime('%Y-%m-%dT%H:%M:%SZ','now')");
  values.push(cardId, deckId);

  db.prepare(`UPDATE cards SET ${fields.join(', ')} WHERE id = ? AND deck_id = ?`).run(...values);
  return getCard(deckId, cardId);
}

export function setImageUrl(deckId, cardId, imageUrl) {
  const db = getDb();
  const card = db.prepare('SELECT id FROM cards WHERE id = ? AND deck_id = ?').get(cardId, deckId);
  if (!card) throw new AppError('Card not found', 404);

  db.prepare(
    "UPDATE cards SET image_url = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ','now') WHERE id = ? AND deck_id = ?"
  ).run(imageUrl, cardId, deckId);

  return getCard(deckId, cardId);
}

export function deleteCard(deckId, cardId) {
  const db = getDb();
  const result = db.prepare('DELETE FROM cards WHERE id = ? AND deck_id = ?').run(cardId, deckId);
  if (result.changes === 0) throw new AppError('Card not found', 404);
}
