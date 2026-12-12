import { getSql, setCorsHeaders } from './_db.js';
import {
  createAdminSession,
  ensureAdminTables,
  hashPassword,
  requireAdmin,
  verifyPassword,
} from './_auth.js';

export default async function handler(req, res) {
  setCorsHeaders(res);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    await ensureAdminTables();
    const sql = getSql();

    // GET /api/admin-auth -> verify current session
    if (req.method === 'GET') {
      const session = await requireAdmin(req);
      if (!session) {
        return res.status(401).json({ ok: false, authenticated: false });
      }
      return res.status(200).json({
        ok: true,
        authenticated: true,
        username: session.username,
      });
    }

    // POST /api/admin-auth -> login
    if (req.method === 'POST') {
      const { username, password } = req.body || {};
      if (!username || !password) {
        return res.status(400).json({ ok: false, error: 'ইউজারনেম এবং পাসওয়ার্ড দিন।' });
      }
      const rows = await sql`
        SELECT username, password_hash
        FROM admin_accounts
        WHERE username = ${String(username).trim()}
        LIMIT 1
      `;
      const account = rows[0];
      if (!account || !verifyPassword(password, account.password_hash)) {
        return res.status(401).json({ ok: false, error: 'ভুল ইউজারনেম অথবা পাসওয়ার্ড!' });
      }

      const token = await createAdminSession(account.username);
      return res.status(200).json({
        ok: true,
        token,
        username: account.username,
      });
    }

    // PUT /api/admin-auth -> change password/username (requires valid session)
    if (req.method === 'PUT') {
      const session = await requireAdmin(req);
      if (!session) {
        return res.status(401).json({ ok: false, error: 'অননুমোদিত অ্যাক্সেস — আবার লগইন করুন।' });
      }
      const { currentPassword, newUsername, newPassword } = req.body || {};
      if (!currentPassword || !newPassword || String(newPassword).length < 6) {
        return res.status(400).json({ ok: false, error: 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' });
      }
      const [account] = await sql`
        SELECT id, username, password_hash
        FROM admin_accounts
        WHERE username = ${session.username}
        LIMIT 1
      `;
      if (!account || !verifyPassword(currentPassword, account.password_hash)) {
        return res.status(403).json({ ok: false, error: 'বর্তমান পাসওয়ার্ড সঠিক নয়।' });
      }

      const targetUser = (newUsername || account.username).trim();
      const newHash = hashPassword(newPassword);
      await sql`
        UPDATE admin_accounts
        SET username = ${targetUser}, password_hash = ${newHash}, updated_at = NOW()
        WHERE id = ${account.id}
      `;
      await sql`
        UPDATE admin_sessions
        SET username = ${targetUser}
        WHERE username = ${account.username}
      `;
      return res.status(200).json({ ok: true, username: targetUser });
    }

    // DELETE /api/admin-auth -> logout
    if (req.method === 'DELETE') {
      const auth = req.headers?.authorization || '';
      const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
      if (token) {
        await sql`DELETE FROM admin_sessions WHERE token = ${token}`;
      }
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
