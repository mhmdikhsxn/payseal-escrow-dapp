import { PGlite } from '@electric-sql/pglite';
import { drizzle as drizzlePglite } from 'drizzle-orm/pglite';
import { createNeonDb, type DatabaseClient } from './client.js';
import * as schema from './schema.js';
import fs from 'node:fs';
import path from 'node:path';

const DDL_SQL = `
  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    client_address TEXT NOT NULL,
    freelancer_address TEXT NOT NULL,
    arbiter_address TEXT NOT NULL,
    arbiter_fee_bps INTEGER NOT NULL,
    metadata_hash TEXT NOT NULL,
    tx_hash TEXT,
    created_at BIGINT NOT NULL,
    updated_at BIGINT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS milestones (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    milestone_index INTEGER NOT NULL,
    title TEXT NOT NULL,
    scope TEXT NOT NULL,
    amount DOUBLE PRECISION NOT NULL,
    deadline TEXT NOT NULL,
    deliverable_url TEXT NOT NULL DEFAULT '',
    deliverable_notes TEXT NOT NULL DEFAULT '',
    deliverable_hash TEXT NOT NULL DEFAULT '',
    submitted_at BIGINT,
    dispute_reason TEXT,
    dispute_raised_by TEXT,
    resolution_summary TEXT
  );

  CREATE UNIQUE INDEX IF NOT EXISTS milestones_project_idx_unique
    ON milestones (project_id, milestone_index);

  CREATE TABLE IF NOT EXISTS activities (
    id SERIAL PRIMARY KEY,
    project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    event TEXT NOT NULL,
    actor TEXT NOT NULL,
    detail TEXT NOT NULL,
    tx_hash TEXT NOT NULL,
    created_at BIGINT NOT NULL
  );
`;

/**
 * Connects to external PostgreSQL (Neon/Supabase) when DATABASE_URL is provided,
 * otherwise runs an embedded PostgreSQL engine via PGlite for zero-config local dev/tests.
 */
export async function createLocalOrRemoteDb(options?: {
  databaseUrl?: string;
  dataDir?: string;
}): Promise<{ db: DatabaseClient; mode: 'postgres' | 'pglite'; close?: () => Promise<void> }> {
  if (options?.databaseUrl) {
    return {
      db: createNeonDb(options.databaseUrl),
      mode: 'postgres',
    };
  }

  let client: PGlite;
  if (options?.dataDir === 'memory://') {
    client = new PGlite();
  } else {
    const dir = options?.dataDir ?? path.resolve(process.cwd(), '.data', 'pglite');
    fs.mkdirSync(dir, { recursive: true });
    client = new PGlite(dir);
  }

  await client.exec(DDL_SQL);
  const db = drizzlePglite(client, { schema }) as unknown as DatabaseClient;

  return {
    db,
    mode: 'pglite',
    close: () => client.close(),
  };
}
