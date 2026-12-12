import { ensureSchema, getSql, setCorsHeaders } from './_db.js';

export default async function handler(req, res) {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    await ensureSchema();
    const sql = getSql();

    if (req.method === 'GET') {
      const options = await sql`
        SELECT option_id AS id, label, votes
        FROM poll_votes
        ORDER BY CASE option_id WHEN 'video' THEN 1 WHEN 'news' THEN 2 ELSE 3 END
      `;
      return res.status(200).json({ ok: true, options });
    }

    if (req.method === 'POST') {
      const { optionId } = req.body || {};
      if (!['video', 'news', 'frame'].includes(optionId)) {
        return res.status(400).json({ ok: false, error: 'Invalid optionId' });
      }
      await sql`
        UPDATE poll_votes
        SET votes = votes + 1, updated_at = NOW()
        WHERE option_id = ${optionId}
      `;
      const options = await sql`
        SELECT option_id AS id, label, votes
        FROM poll_votes
        ORDER BY CASE option_id WHEN 'video' THEN 1 WHEN 'news' THEN 2 ELSE 3 END
      `;
      return res.status(200).json({ ok: true, options });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
