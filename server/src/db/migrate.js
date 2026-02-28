import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import path from 'path';
import { seedAdmin } from './seed.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCHEMA_PATH = path.resolve(__dirname, 'schema.sql');

function addColumnIfMissing(db, table, column, definition) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!cols.find((c) => c.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

export function runMigration(db) {
  const schema = readFileSync(SCHEMA_PATH, 'utf8');
  db.exec(schema);

  // Streak columns on users (added in v2)
  addColumnIfMissing(db, 'users', 'current_streak',  'INTEGER NOT NULL DEFAULT 0');
  addColumnIfMissing(db, 'users', 'longest_streak',  'INTEGER NOT NULL DEFAULT 0');
  addColumnIfMissing(db, 'users', 'last_study_date', 'TEXT');

  // Image URL on cards (added in v2)
  addColumnIfMissing(db, 'cards', 'image_url', 'TEXT');

  // Study interval settings on decks (added in v3)
  addColumnIfMissing(db, 'decks', 'again_days',        'INTEGER NOT NULL DEFAULT 1');
  addColumnIfMissing(db, 'decks', 'again_unit',        "TEXT NOT NULL DEFAULT 'days'");
  addColumnIfMissing(db, 'decks', 'hard_days',         'INTEGER');
  addColumnIfMissing(db, 'decks', 'hard_unit',         "TEXT NOT NULL DEFAULT 'days'");
  addColumnIfMissing(db, 'decks', 'good_days',         'INTEGER');
  addColumnIfMissing(db, 'decks', 'good_unit',         "TEXT NOT NULL DEFAULT 'days'");
  addColumnIfMissing(db, 'decks', 'easy_days',         'INTEGER');
  addColumnIfMissing(db, 'decks', 'easy_unit',         "TEXT NOT NULL DEFAULT 'days'");
  addColumnIfMissing(db, 'decks', 'max_interval_days', 'INTEGER NOT NULL DEFAULT 365');

  const adminExists = db.prepare(
    "SELECT 1 FROM users WHERE role = 'admin' LIMIT 1"
  ).get();

  if (!adminExists) {
    seedAdmin(db);
  }
}

// Allow running directly: node src/db/migrate.js
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  import('dotenv/config').then(() => {
    import('../config/database.js').then(({ getDb }) => {
      getDb();
      console.log('[migrate] Done.');
      process.exit(0);
    });
  });
}
