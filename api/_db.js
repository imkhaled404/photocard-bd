import { neon } from '@neondatabase/serverless';

let schemaPromise = null;

export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error('DATABASE_URL environment variable is not configured');
  }
  return neon(url);
}

export async function ensureSchema() {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      const sql = getSql();

      await sql`
        CREATE TABLE IF NOT EXISTS site_settings (
          key TEXT PRIMARY KEY,
          value JSONB NOT NULL,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS poll_votes (
          option_id TEXT PRIMARY KEY,
          label TEXT NOT NULL,
          votes INTEGER NOT NULL DEFAULT 0,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS custom_frames (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          subtitle TEXT NOT NULL DEFAULT '',
          category TEXT NOT NULL DEFAULT 'campaign',
          frame_png TEXT NOT NULL,
          creator_name TEXT NOT NULL DEFAULT 'ক্রিয়েটর',
          views INTEGER NOT NULL DEFAULT 1,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS frame_stats (
          frame_id TEXT PRIMARY KEY,
          views INTEGER NOT NULL DEFAULT 0,
          downloads INTEGER NOT NULL DEFAULT 0,
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE TABLE IF NOT EXISTS saved_creations (
          id TEXT PRIMARY KEY,
          client_id TEXT NOT NULL,
          type TEXT NOT NULL,
          title TEXT NOT NULL,
          template_id TEXT NOT NULL DEFAULT '',
          thumbnail TEXT NOT NULL DEFAULT '',
          payload JSONB NOT NULL DEFAULT '{}'::jsonb,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;

      await sql`
        CREATE INDEX IF NOT EXISTS idx_saved_creations_client
        ON saved_creations (client_id, created_at DESC)
      `;

      // Seed default poll options idempotently
      await sql`
        INSERT INTO poll_votes (option_id, label, votes)
        VALUES
          ('video', 'পত্রিকা স্টাইল ভিডিও নিউজ এডিটর', 642),
          ('news', '১৮৪+ বাংলা নিউজ ফটোকার্ড মেকার', 518),
          ('frame', 'নির্বাচন ও ঈদ ফটো/টেক্সট ফ্রেম', 384)
        ON CONFLICT (option_id) DO NOTHING
      `;
    })().catch((err) => {
      schemaPromise = null;
      throw err;
    });
  }
  return schemaPromise;
}

export function setCorsHeaders(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}
