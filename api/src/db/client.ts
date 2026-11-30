import { neon } from '@neondatabase/serverless';
import { drizzle as drizzleNeon } from 'drizzle-orm/neon-http';
import type { PgDatabase } from 'drizzle-orm/pg-core';
import * as schema from './schema.js';

export type DatabaseClient = PgDatabase<any, typeof schema>;

export function createNeonDb(databaseUrl: string): DatabaseClient {
  const sql = neon(databaseUrl);
  return drizzleNeon(sql, { schema });
}
