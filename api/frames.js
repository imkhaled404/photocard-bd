import { ensureSchema, getSql, setCorsHeaders } from './_db.js';

export default async function handler(req, res) {
  setCorsHeaders(res);
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    await ensureSchema();
    const sql = getSql();

    if (req.method === 'GET') {
      const [customFrames, stats] = await Promise.all([
        sql`
          SELECT id, title, subtitle, category, frame_png AS "framePng", creator_name AS "creatorName", views, created_at AS "createdAt"
          FROM custom_frames
          ORDER BY created_at DESC
          LIMIT 60
        `,
        sql`SELECT frame_id AS "frameId", views, downloads FROM frame_stats`,
      ]);
      const statsMap = {};
      for (const s of stats) {
        statsMap[s.frameId] = { views: s.views, downloads: s.downloads };
      }
      return res.status(200).json({ ok: true, customFrames, stats: statsMap });
    }

    if (req.method === 'POST') {
      const { title, subtitle = '', category = 'campaign', framePng, creatorName = 'ক্রিয়েটর' } = req.body || {};
      if (!title || !framePng || typeof framePng !== 'string') {
        return res.status(400).json({ ok: false, error: 'title and framePng are required' });
      }
      if (framePng.length > 2_800_000) {
        return res.status(413).json({ ok: false, error: 'PNG ফাইলটি ২ মেগাবাইটের কম হতে হবে' });
      }
      const id = `cf-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const [created] = await sql`
        INSERT INTO custom_frames (id, title, subtitle, category, frame_png, creator_name, views)
        VALUES (${id}, ${title.trim().slice(0, 120)}, ${subtitle.trim().slice(0, 180)}, ${category}, ${framePng}, ${creatorName.trim().slice(0, 60)}, 1)
        RETURNING id, title, subtitle, category, frame_png AS "framePng", creator_name AS "creatorName", views, created_at AS "createdAt"
      `;
      return res.status(201).json({ ok: true, frame: created });
    }

    if (req.method === 'PATCH') {
      const { frameId, action = 'view' } = req.body || {};
      if (!frameId || typeof frameId !== 'string') {
        return res.status(400).json({ ok: false, error: 'frameId is required' });
      }
      const addView = action === 'view' ? 1 : 0;
      const addDl = action === 'download' ? 1 : 0;
      await sql`
        INSERT INTO frame_stats (frame_id, views, downloads, updated_at)
        VALUES (${frameId}, ${addView}, ${addDl}, NOW())
        ON CONFLICT (frame_id)
        DO UPDATE SET
          views = frame_stats.views + ${addView},
          downloads = frame_stats.downloads + ${addDl},
          updated_at = NOW()
      `;
      if (frameId.startsWith('cf-') && addView > 0) {
        await sql`UPDATE custom_frames SET views = views + 1 WHERE id = ${frameId}`;
      }
      return res.status(200).json({ ok: true });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
