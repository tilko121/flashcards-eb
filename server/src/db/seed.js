import bcrypt from 'bcryptjs';

export function seedAdmin(db) {
  const password = process.env.ADMIN_SEED_PASSWORD ?? 'ChangeMe123!';
  const hash = bcrypt.hashSync(password, 12);

  db.prepare(`
    INSERT INTO users (username, email, password_hash, role)
    VALUES ('admin', 'admin@kartice.local', ?, 'admin')
  `).run(hash);

  console.log(`[seed] Admin created — username: admin  password: ${password}`);
  console.log('[seed] CHANGE THIS PASSWORD after first login.');
}
