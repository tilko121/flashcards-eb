import { config } from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';
import readline from 'readline';
import { rmSync, readdirSync, existsSync } from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
config({ path: path.resolve(__dirname, '../../.env') });

// Imports that depend on env must come after config()
const { DatabaseSync } = await import('node:sqlite');
const { seedAdmin }    = await import('./seed.js');

const DB_PATH    = path.resolve(__dirname, '../../data/kartice.db');
const UPLOADS_DIR = path.resolve(__dirname, '../../..', process.env.UPLOADS_DIR ?? 'uploads');

function clearUploads() {
  if (!existsSync(UPLOADS_DIR)) {
    console.log('[reset] No uploads directory found — skipping.');
    return;
  }
  const files = readdirSync(UPLOADS_DIR);
  for (const file of files) {
    rmSync(path.join(UPLOADS_DIR, file), { recursive: true, force: true });
  }
  console.log(`[reset] Cleared ${files.length} file(s) from uploads/`);
}

function resetDatabase() {
  const db = new DatabaseSync(DB_PATH);
  db.exec('PRAGMA foreign_keys = OFF');
  db.exec('DELETE FROM refresh_tokens');
  db.exec('DELETE FROM user_progress');
  db.exec('DELETE FROM cards');
  db.exec('DELETE FROM decks');
  db.exec('DELETE FROM users');
  // Reset auto-increment counters
  db.exec("DELETE FROM sqlite_sequence WHERE name IN ('users','decks','cards','user_progress','refresh_tokens')");
  db.exec('PRAGMA foreign_keys = ON');
  seedAdmin(db);
  db.close();
  console.log('[reset] Database cleared and admin re-seeded.');
}

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

rl.question('\nThis will permanently delete ALL users, decks, cards, progress, and uploads.\nType "yes" to confirm: ', (answer) => {
  rl.close();
  if (answer.trim().toLowerCase() === 'yes') {
    resetDatabase();
    clearUploads();
    console.log('[reset] Done.');
  } else {
    console.log('[reset] Aborted — nothing was changed.');
  }
});
