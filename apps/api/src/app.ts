import helmet from '@fastify/helmet';
import { systemStatusSchema, type SystemStatus } from '@app/contracts';
import { sql } from 'drizzle-orm';
import Fastify, { type FastifyError, type FastifyServerOptions } from 'fastify';
import type { Database } from './db/client.ts';
import { registerOriginGuard } from './origin-guard.ts';
import { registerWebApp } from './web-app.ts';

interface AppOptions {
  db: Database;
  webRoot: string;
  version?: string;
  /** Optional until the single-service setup is gone (ADR-0009). */
  originSecret?: string | undefined;
  logger?: FastifyServerOptions['logger'];
}

export async function buildApp({
  db,
  webRoot,
  version = 'dev',
  originSecret,
  logger = false,
}: AppOptions) {
  const app = Fastify({ logger });
  if (originSecret) registerOriginGuard(app, originSecret);

  await app.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        // Angular adds component styles as <style> elements.
        styleSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:'],
        objectSrc: ["'none'"],
        frameAncestors: ["'none'"],
        requireTrustedTypesFor: ["'script'"],
        trustedTypes: ['angular', 'angular#bundler'],
        // The host terminates HTTPS. Upgrading would break local HTTP in Safari.
        upgradeInsecureRequests: null,
      },
    },
  });

  app.setErrorHandler((error: FastifyError, request, reply) => {
    const status = error.statusCode ?? 500;
    if (status < 500) return reply.code(status).send({ error: 'bad_request' });
    request.log.error({ err: error }, 'Request failed');
    return reply.code(status).send({ error: 'internal_error' });
  });

  // For the host's health checks. It must not query the database, or Neon never sleeps (ADR-0003).
  app.get('/api/health', () => ({ status: 'ok', version }));

  app.get('/api/status', async (request, reply): Promise<SystemStatus> => {
    let database: SystemStatus['database'] = 'up';
    try {
      await db.execute(sql`select 1`);
    } catch (error) {
      request.log.error({ err: error }, 'Database check failed');
      database = 'down';
    }
    reply.header('Cache-Control', 'no-store');
    return systemStatusSchema.parse({ database, checkedAt: new Date().toISOString() });
  });

  await registerWebApp(app, webRoot);
  return app;
}
