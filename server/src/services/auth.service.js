import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { randomBytes, createHash } from 'crypto';
import { getDb } from '../config/database.js';
import { env } from '../config/env.js';
import { AppError } from '../utils/errors.js';

function sanitize(user) {
  const { password_hash: _, ...safe } = user;
  return safe;
}

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex');
}

function issueTokens(user) {
  const accessToken = jwt.sign(
    { sub: user.id, username: user.username, role: user.role },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

  const rawRefresh = randomBytes(40).toString('hex');
  const tokenHash = hashToken(rawRefresh);
  const expiresAt = new Date(
    Date.now() + env.refreshTokenExpiryDays * 24 * 60 * 60 * 1000
  ).toISOString();

  const db = getDb();
  db.prepare(
    'INSERT INTO refresh_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)'
  ).run(user.id, tokenHash, expiresAt);

  return { accessToken, refreshToken: rawRefresh };
}

export function register(username, email, password) {
  const db = getDb();

  const exists = db.prepare(
    'SELECT id FROM users WHERE email = ? OR username = ?'
  ).get(email, username);
  if (exists) throw new AppError('Username or email already taken', 409);

  const hash = bcrypt.hashSync(password, env.bcryptRounds);
  const result = db.prepare(
    'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)'
  ).run(username, email, hash);

  return db.prepare('SELECT * FROM users WHERE id = ?').get(Number(result.lastInsertRowid));
}

export function login(email, password) {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) throw new AppError('Invalid credentials', 401);

  const valid = bcrypt.compareSync(password, user.password_hash);
  if (!valid) throw new AppError('Invalid credentials', 401);

  const { accessToken, refreshToken } = issueTokens(user);
  return { token: accessToken, refreshToken, user: sanitize(user) };
}

export function refresh(rawRefreshToken) {
  const db = getDb();
  const tokenHash = hashToken(rawRefreshToken);
  const now = new Date().toISOString();

  const stored = db.prepare(
    'SELECT * FROM refresh_tokens WHERE token_hash = ? AND expires_at > ?'
  ).get(tokenHash, now);

  if (!stored) throw new AppError('Invalid or expired refresh token', 401);

  // Rotate: delete old, issue new
  db.prepare('DELETE FROM refresh_tokens WHERE id = ?').run(stored.id);

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(stored.user_id);
  if (!user) throw new AppError('User not found', 401);

  const { accessToken, refreshToken: newRefresh } = issueTokens(user);
  return { token: accessToken, refreshToken: newRefresh, user: sanitize(user) };
}

export function logout(rawRefreshToken) {
  if (!rawRefreshToken) return;
  const db = getDb();
  const tokenHash = hashToken(rawRefreshToken);
  db.prepare('DELETE FROM refresh_tokens WHERE token_hash = ?').run(tokenHash);
}

export function getById(id) {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  if (!user) throw new AppError('User not found', 404);
  return sanitize(user);
}

export function listUsers() {
  const db = getDb();
  return db.prepare(
    'SELECT id, username, email, role, current_streak, longest_streak, last_study_date, created_at FROM users ORDER BY id'
  ).all();
}

export function updateRole(id, role) {
  const db = getDb();
  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(id);
  if (!user) throw new AppError('User not found', 404);
  db.prepare(
    "UPDATE users SET role = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ','now') WHERE id = ?"
  ).run(role, id);
  return getById(id);
}

export function deleteUser(id) {
  const db = getDb();
  const result = db.prepare('DELETE FROM users WHERE id = ?').run(id);
  if (result.changes === 0) throw new AppError('User not found', 404);
}

export function changeOwnPassword(id, currentPassword, newPassword) {
  const db = getDb();
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  if (!user) throw new AppError('User not found', 404);
  if (!bcrypt.compareSync(currentPassword, user.password_hash)) {
    throw new AppError('Current password is incorrect', 401);
  }
  const hash = bcrypt.hashSync(newPassword, env.bcryptRounds);
  db.prepare(
    "UPDATE users SET password_hash = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ','now') WHERE id = ?"
  ).run(hash, id);
}

export function resetPassword(id, newPassword) {
  const db = getDb();
  const user = db.prepare('SELECT id FROM users WHERE id = ?').get(id);
  if (!user) throw new AppError('User not found', 404);
  const hash = bcrypt.hashSync(newPassword, env.bcryptRounds);
  db.prepare(
    "UPDATE users SET password_hash = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ','now') WHERE id = ?"
  ).run(hash, id);
}
