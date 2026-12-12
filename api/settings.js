import { ensureSchema, getSql, setCorsHeaders } from './_db.js';

export default async function handler(req, res) {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    await ensureSchema();
    const sql = getSql();

    if (req.method === 'GET') {
      const rows = await sql`SELECT key, value, updated_at FROM site_settings`;
      const result = {};
      for (const r of rows) {
        result[r.key] = r.value;
      }
      return res.status(200).json({ ok: true, settings: result });
    }

    if (req.method === 'PUT' || req.method === 'POST') {
      const { key, value } = req.body || {};
      if (!key || typeof key !== 'string' || value === undefined) {
        return res.status(400).json({ ok: false, error: 'key and value are required' });
      }
      const allowedKeys = ['adsense', 'default_brand'];
      if (!allowedKeys.includes(key)) {
        return res.status(400).json({ ok: false, error: 'Invalid settings key' });
      }

      await sql`
        INSERT INTO site_settings (key, value, updated_at)
        VALUES (${key}, ${JSON.stringify(value)}::jsonb, NOW())
        ON CONFLICT (key)
        DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()
      `;

      return res.status(200).json({ ok: true, key, value });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
