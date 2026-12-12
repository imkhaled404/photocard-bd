import { getSql, setCorsHeaders } from './_db.js';
import { requireAdmin } from './_auth.js';

export default async function handler(req, res) {
  setCorsHeaders(res);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(200).end();

  try {
    const session = await requireAdmin(req);
    if (!session) {
      return res.status(401).json({ ok: false, error: 'Admin authentication required' });
    }

    const sql = getSql();

    if (req.method === 'GET') {
      const [counts] = await sql`
        SELECT
          (SELECT COUNT(*)::int FROM custom_frames) AS custom_frames,
          (SELECT COUNT(*)::int FROM saved_creations) AS saved_creations,
          (SELECT COALESCE(SUM(views), 0)::int FROM frame_stats) AS total_frame_views,
          (SELECT COALESCE(SUM(downloads), 0)::int FROM frame_stats) AS total_frame_downloads,
          (SELECT COALESCE(SUM(votes), 0)::int FROM poll_votes) AS total_poll_votes
      `;
      const recentCreations = await sql`
        SELECT id, client_id AS "clientId", type, title, template_id AS "templateId", thumbnail, created_at AS "createdAt"
        FROM saved_creations
        ORDER BY created_at DESC
        LIMIT 30
      `;
      const customFrames = await sql`
        SELECT id, title, subtitle, category, frame_png AS "framePng", creator_name AS "creatorName", views, created_at AS "createdAt"
        FROM custom_frames
        ORDER BY created_at DESC
        LIMIT 60
      `;
      const pollOptions = await sql`
        SELECT option_id AS id, label, votes
        FROM poll_votes
        ORDER BY CASE option_id WHEN 'video' THEN 1 WHEN 'news' THEN 2 ELSE 3 END
      `;
      const settingsRows = await sql`SELECT key, value FROM site_settings`;
      const settings = {};
      for (const r of settingsRows) settings[r.key] = r.value;

      return res.status(200).json({
        ok: true,
        admin: session.username,
        counts,
        settings,
        customFrames,
        recentCreations,
        pollOptions,
      });
    }

    // Admin moderation DELETE actions (delete frame, delete creation, reset poll)
    if (req.method === 'DELETE') {
      const { resource, id } = req.query || {};
      if (resource === 'frame' && id) {
        await sql`DELETE FROM custom_frames WHERE id = ${String(id)}`;
        return res.status(200).json({ ok: true, deleted: id });
      }
      if (resource === 'creation' && id) {
        await sql`DELETE FROM saved_creations WHERE id = ${String(id)}`;
        return res.status(200).json({ ok: true, deleted: id });
      }
      return res.status(400).json({ ok: false, error: 'Invalid resource or id' });
    }

    // Admin PUT actions (update poll options/counts)
    if (req.method === 'PUT') {
      const { action, pollOptions } = req.body || {};
      if (action === 'update_poll' && Array.isArray(pollOptions)) {
        for (const opt of pollOptions) {
          if (!opt.id || !opt.label) continue;
          await sql`
            INSERT INTO poll_votes (option_id, label, votes, updated_at)
            VALUES (${String(opt.id)}, ${String(opt.label).trim().slice(0, 120)}, ${Math.max(0, Number(opt.votes) || 0)}, NOW())
            ON CONFLICT (option_id)
            DO UPDATE SET label = EXCLUDED.label, votes = EXCLUDED.votes, updated_at = NOW()
          `;
        }
        return res.status(200).json({ ok: true });
      }
      return res.status(400).json({ ok: false, error: 'Unknown admin action' });
    }

    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
}
