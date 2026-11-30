import { serve } from '@hono/node-server';
import { createApp } from './app.js';
import { createLocalOrRemoteDb } from './db/local.js';

const port = Number(process.env.PORT ?? 8787);
const databaseUrl = process.env.DATABASE_URL || undefined;
const corsOrigin = process.env.CORS_ORIGIN ?? '*';

const { db, mode } = await createLocalOrRemoteDb({ databaseUrl });
const app = createApp(db, { corsOrigin });

console.log(`PactFlow API listening on http://localhost:${port} (db mode: ${mode})`);

serve({
  fetch: app.fetch,
  port,
});
