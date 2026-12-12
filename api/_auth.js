import crypto from 'node:crypto';
import { ensureSchema, getSql } from './_db.js';

const DEFAULT_ADMIN_USER = process.env.ADMIN_USERNAME || 'admin';
const DEFAULT_ADMIN_PASS = process.env.ADMIN_PASSWORD || 'PhotoCard@2026';

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, hashHex] = stored.split(':');
  const candidate = crypto.scryptSync(String(password), salt, 64);
  const target = Buffer.from(hashHex, 'hex');
  if (candidate.length !== target.length) return false;
  return crypto.timingSafeEqual(candidate, target);
}

export async function ensureAdminTables() {
  await ensureSchema();
  const sql = getSql();

  await sql`
    CREATE TABLE IF NOT EXISTS admin_accounts (
      id SERIAL PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS admin_sessions (
      token TEXT PRIMARY KEY,
      username TEXT NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  // Seed initial admin account if table is empty
  const existing = await sql`SELECT id FROM admin_accounts LIMIT 1`;
  if (existing.length === 0) {
    const hashed = hashPassword(DEFAULT_ADMIN_PASS);
    await sql`
      INSERT INTO admin_accounts (username, password_hash)
      VALUES (${DEFAULT_ADMIN_USER}, ${hashed})
      ON CONFLICT (username) DO NOTHING
    `;
  }
}

export async function createAdminSession(username) {
  const sql = getSql();
  const token = crypto.randomBytes(32).toString('hex');
  await sql`
    INSERT INTO admin_sessions (token, username, expires_at)
    VALUES (${token}, ${username}, NOW() + INTERVAL '7 days')
  `;
  return token;
}

export async function requireAdmin(req) {
  await ensureAdminTables();
  const auth = req.headers?.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) return null;

  const sql = getSql();
  const rows = await sql`
    SELECT username, expires_at
    FROM admin_sessions
    WHERE token = ${token} AND expires_at > NOW()
    LIMIT 1
  `;
  return rows[0] || null;
}
