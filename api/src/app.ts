import { Hono } from 'hono';
import { cors } from 'hono/cors';
import type { DatabaseClient } from './db/client.js';
import { createProjectsRouter } from './routes/projects.js';

export interface AppConfig {
  corsOrigin?: string;
}

export function createApp(db: DatabaseClient, config: AppConfig = {}) {
  const app = new Hono();

  app.use(
    '*',
    cors({
      origin: config.corsOrigin ?? '*',
      allowMethods: ['GET', 'POST', 'OPTIONS'],
      allowHeaders: ['Content-Type', 'Authorization'],
    })
  );

  app.get('/health', (c) => {
    return c.json({
      status: 'ok',
      service: 'pactflow-api',
      chainId: 84532,
      timestamp: Date.now(),
    });
  });

  app.route('/api/projects', createProjectsRouter(db));

  return app;
}
