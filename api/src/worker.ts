import { createApp } from './app.js';
import { createNeonDb } from './db/client.js';

export interface Env {
  DATABASE_URL: string;
  CORS_ORIGIN?: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (!env.DATABASE_URL) {
      return Response.json(
        { error: 'DATABASE_URL secret is not configured on Cloudflare Worker.' },
        { status: 500 }
      );
    }
    const db = createNeonDb(env.DATABASE_URL);
    const app = createApp(db, { corsOrigin: env.CORS_ORIGIN });
    return app.fetch(request);
  },
};
