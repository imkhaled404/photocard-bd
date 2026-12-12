import { ensureSchema, getSql, setCorsHeaders } from './_db.js';

export default async function handler(req, res) {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    await ensureSchema();
    const sql = getSql();

    if (req.method === 'GET') {
      const clientId = req.query?.clientId;
      const rows = clientId
        ? await sql`
            SELECT id, client_id AS "clientId", type, title, template_id AS "templateId", thumbnail, payload, created_at AS "createdAt"
            FROM saved_creations
            WHERE client_id = ${String(clientId)}
            ORDER BY created_at DESC
            LIMIT 40
          `
        : await sql`
            SELECT id, client_id AS "clientId", type, title, template_id AS "templateId", thumbnail, payload, created_at AS "createdAt"
            FROM saved_creations
            ORDER BY created_at DESC
            LIMIT 20
          `;
      return res.status(200).json({ ok: true, creations: rows });
    }

    if (req.method === 'POST') {
      const { clientId, type, title, templateId = '', thumbnail = '', payload = {} } = req.body || {};
      if (!clientId || !type || !title) {
        return res.status(400).json({ ok: false, error: 'clientId, type, and title are required' });
      }
      if (thumbnail && thumbnail.length > 900_000) {
        return res.status(413).json({ ok: false, error: 'Thumbnail too large' });
      }
      const id = `cr-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const [created] = await sql`
        INSERT INTO saved_creations (id, client_id, type, title, template_id, thumbnail, payload)
        VALUES (${id}, ${String(clientId).slice(0, 80)}, ${String(type).slice(0, 32)}, ${String(title).trim().slice(0, 160)}, ${String(templateId).slice(0, 64)}, ${thumbnail}, ${JSON.stringify(payload)}::jsonb)
        RETURNING id, client_id AS "clientId", type, title, template_id AS "templateId", thumbnail, payload, created_at AS "createdAt"
      `;
      return res.status(201).json({ ok: true, creation: created });
    }

    if (req.method === 'DELETE') {
      const id = req.query?.id || req.body?.id;
      const clientId = req.query?.clientId || req.body?.clientId;
      if (!id || !clientId) {
        return res.status(400).json({ ok: false, error: 'id and clientId are required' });
      }
      await sql`DELETE FROM saved_creations WHERE id = ${String(id)} AND client_id = ${String(clientId)}`;
      return res.status(200).json({ ok: true, deletedId: id });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
