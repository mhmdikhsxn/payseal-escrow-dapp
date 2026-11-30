import { Hono } from 'hono';
import { createApp } from './app.js';
import { createLocalOrRemoteDb } from './db/local.js';

let cachedApp: Hono | null = null;
let initPromise: Promise<Hono> | null = null;

async function getApp(): Promise<Hono> {
  if (cachedApp) return cachedApp;
  if (!initPromise) {
    initPromise = (async () => {
      const databaseUrl = process.env.DATABASE_URL || undefined;
      const corsOrigin = process.env.CORS_ORIGIN ?? '*';
      const { db } = await createLocalOrRemoteDb({
        databaseUrl,
        dataDir: 'memory://',
      });
      cachedApp = createApp(db, { corsOrigin });
      return cachedApp;
    })();
  }
  return initPromise;
}

const app = new Hono();

app.all('*', async (c) => {
  const inner = await getApp();
  return inner.fetch(c.req.raw);
});

export default app;
