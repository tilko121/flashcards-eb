import { getDb } from '../config/database.js';
import { AppError } from '../utils/errors.js';

function parseTags(deck) {
  return { ...deck, tags: JSON.parse(deck.tags ?? '[]') };
}

export function listDecks({ page = 1, limit = 20, q = '' } = {}) {
  const db = getDb();
  const offset = (page - 1) * limit;
  const search = q ? `%${q}%` : null;

  const where = search
    ? "WHERE (d.title LIKE ? OR d.description LIKE ? OR d.tags LIKE ?)"
    : '';
  const params = search ? [search, search, search] : [];

  const totalRow = db.prepare(
    `SELECT COUNT(*) as count FROM decks d ${where}`
  ).get(...params);
  const total = totalRow.count;

  const decks = db.prepare(`
    SELECT d.*, u.username as creator,
           COUNT(c.id) as card_count
    FROM decks d
    LEFT JOIN users u ON u.id = d.created_by
    LEFT JOIN cards c ON c.deck_id = d.id
    ${where}
    GROUP BY d.id
    ORDER BY d.updated_at DESC
    LIMIT ? OFFSET ?
  `).all(...params, limit, offset);

  return {
    data: decks.map(parseTags),
    total,
    page,
    limit,
    pages: Math.ceil(total / limit),
  };
}

export function getDeck(id) {
  const db = getDb();
  const deck = db.prepare(`
    SELECT d.*, u.username as creator,
           COUNT(c.id) as card_count
    FROM decks d
    LEFT JOIN users u ON u.id = d.created_by
    LEFT JOIN cards c ON c.deck_id = d.id
    WHERE d.id = ?
    GROUP BY d.id
  `).get(id);
  if (!deck) throw new AppError('Deck not found', 404);
  return parseTags(deck);
}

export function createDeck({ title, description, tags, is_public, userId }) {
  const db = getDb();
  const result = db.prepare(`
    INSERT INTO decks (title, description, tags, is_public, created_by)
    VALUES (?, ?, ?, ?, ?)
  `).run(title, description ?? '', JSON.stringify(tags ?? []), is_public ?? 1, userId);
  return getDeck(Number(result.lastInsertRowid));
}

export function updateDeck(id, { title, description, tags, is_public }) {
  const db = getDb();
  const deck = db.prepare('SELECT id FROM decks WHERE id = ?').get(id);
  if (!deck) throw new AppError('Deck not found', 404);

  const fields = [];
  const values = [];
  if (title !== undefined) { fields.push('title = ?'); values.push(title); }
  if (description !== undefined) { fields.push('description = ?'); values.push(description); }
  if (tags !== undefined) { fields.push('tags = ?'); values.push(JSON.stringify(tags)); }
  if (is_public !== undefined) { fields.push('is_public = ?'); values.push(is_public ? 1 : 0); }
  fields.push("updated_at = strftime('%Y-%m-%dT%H:%M:%SZ','now')");
  values.push(id);

  db.prepare(`UPDATE decks SET ${fields.join(', ')} WHERE id = ?`).run(...values);
  return getDeck(id);
}

export function deleteDeck(id) {
  const db = getDb();
  const result = db.prepare('DELETE FROM decks WHERE id = ?').run(id);
  if (result.changes === 0) throw new AppError('Deck not found', 404);
}

export function cloneDeck(id, userId) {
  const db = getDb();
  const original = db.prepare('SELECT * FROM decks WHERE id = ?').get(id);
  if (!original) throw new AppError('Deck not found', 404);

  const cards = db.prepare('SELECT * FROM cards WHERE deck_id = ?').all(id);

  db.exec('BEGIN');
  try {
    const deckResult = db.prepare(`
      INSERT INTO decks (title, description, tags, is_public, created_by)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      `${original.title} (copy)`,
      original.description,
      original.tags,
      original.is_public,
      userId
    );
    const newDeckId = Number(deckResult.lastInsertRowid);

    const insertCard = db.prepare(`
      INSERT INTO cards (deck_id, front, back, hint, tags, image_url, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    for (const card of cards) {
      insertCard.run(newDeckId, card.front, card.back, card.hint, card.tags, card.image_url ?? null, userId);
    }

    db.exec('COMMIT');
    return getDeck(newDeckId);
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}
