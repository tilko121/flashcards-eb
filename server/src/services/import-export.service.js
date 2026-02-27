import { getDb } from '../config/database.js';
import { AppError } from '../utils/errors.js';
import { parseCsv, serializeCsv } from '../utils/csv.js';

export function importCards(deckId, fileBuffer, originalName, userId) {
  const db = getDb();
  const deck = db.prepare('SELECT id FROM decks WHERE id = ?').get(deckId);
  if (!deck) throw new AppError('Deck not found', 404);

  const ext = originalName.split('.').pop().toLowerCase();
  const text = fileBuffer.toString('utf8');

  let cards = [];

  if (ext === 'json') {
    const parsed = JSON.parse(text);
    // Accept either { cards: [...] } or a bare array
    cards = Array.isArray(parsed) ? parsed : (parsed.cards ?? []);
  } else if (ext === 'csv') {
    cards = parseCsv(text);
  } else {
    throw new AppError('Unsupported file type', 400);
  }

  if (!Array.isArray(cards) || cards.length === 0) {
    throw new AppError('No cards found in file', 400);
  }

  const invalid = cards.find((c) => !c.front || !c.back);
  if (invalid) throw new AppError('Each card must have a "front" and "back" field', 400);

  const insert = db.prepare(`
    INSERT INTO cards (deck_id, front, back, hint, tags, created_by)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  db.exec('BEGIN');
  try {
    for (const card of cards) {
      insert.run(
        deckId,
        String(card.front).trim(),
        String(card.back).trim(),
        String(card.hint ?? '').trim(),
        JSON.stringify(
          Array.isArray(card.tags)
            ? card.tags
            : String(card.tags ?? '').split(',').map((t) => t.trim()).filter(Boolean)
        ),
        userId
      );
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
  return { imported: cards.length };
}

export function exportJson(deckId) {
  const db = getDb();
  const deck = db.prepare('SELECT * FROM decks WHERE id = ?').get(deckId);
  if (!deck) throw new AppError('Deck not found', 404);

  const cards = db.prepare(
    'SELECT front, back, hint, tags FROM cards WHERE deck_id = ? ORDER BY id'
  ).all(deckId).map((c) => ({ ...c, tags: JSON.parse(c.tags ?? '[]') }));

  return {
    title: deck.title,
    description: deck.description,
    tags: JSON.parse(deck.tags ?? '[]'),
    exportedAt: new Date().toISOString(),
    cards,
  };
}

export function exportCsv(deckId) {
  const db = getDb();
  const deck = db.prepare('SELECT id FROM decks WHERE id = ?').get(deckId);
  if (!deck) throw new AppError('Deck not found', 404);

  const cards = db.prepare(
    'SELECT front, back, hint, tags FROM cards WHERE deck_id = ? ORDER BY id'
  ).all(deckId).map((c) => ({
    ...c,
    tags: JSON.parse(c.tags ?? '[]').join(','),
  }));

  return serializeCsv(['front', 'back', 'hint', 'tags'], cards);
}
