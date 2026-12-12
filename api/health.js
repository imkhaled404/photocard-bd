import { ensureSchema, getSql, setCorsHeaders } from './_db.js';

export default async function handler(req, res) {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    await ensureSchema();
    const sql = getSql();
    const [nowRow] = await sql`SELECT NOW() AS server_time`;
    const [counts] = await sql`
      SELECT
        (SELECT COUNT(*)::int FROM custom_frames) AS custom_frames,
        (SELECT COUNT(*)::int FROM saved_creations) AS saved_creations,
        (SELECT COALESCE(SUM(votes), 0)::int FROM poll_votes) AS total_poll_votes
    `;
    return res.status(200).json({
      ok: true,
      database: 'neon-postgres',
      serverTime: nowRow?.server_time,
      counts,
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
