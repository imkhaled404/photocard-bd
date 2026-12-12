import fs from 'node:fs';
import path from 'node:path';

// Load .env.local if DATABASE_URL isn't already in process.env
if (!process.env.DATABASE_URL) {
  const envPath = path.resolve(process.cwd(), '.env.local');
  if (fs.existsSync(envPath)) {
    const lines = fs.readFileSync(envPath, 'utf8').split('\n');
    for (const line of lines) {
      const m = line.match(/^([^#=]+)=(.*)$/);
      if (m) process.env[m[1].trim()] = m[2].trim();
    }
  }
}

import { ensureSchema, getSql } from '../api/_db.js';
import { ensureAdminTables } from '../api/_auth.js';

async function main() {
  await ensureSchema();
  await ensureAdminTables();
  const sql = getSql();
  const tables = await sql`
    SELECT table_name
    FROM information_schema.tables
    WHERE table_schema = 'public'
    ORDER BY table_name
  `;
  const poll = await sql`SELECT option_id, label, votes FROM poll_votes ORDER BY option_id`;
  console.log('Initialized Neon Postgres tables:', tables.map((t) => t.table_name));
  console.log('Seeded poll_votes rows:', poll.length);
}

main().catch((err) => {
  console.error('DB init failed:', err.message);
  process.exit(1);
});
