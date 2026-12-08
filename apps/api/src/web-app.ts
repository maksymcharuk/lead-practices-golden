import { existsSync } from 'node:fs';
import path from 'node:path';
import fastifyStatic from '@fastify/static';
import type { FastifyInstance } from 'fastify';

const HASHED_FILE = /-[A-Z0-9]{8}\.\w+$/;

function preferredLocale(acceptLanguage = '') {
  // Browsers list languages in order of preference.
  const first = acceptLanguage
    .split(',')
    .map((entry) => entry.trim().slice(0, 2).toLowerCase())
    .find((language) => language === 'en' || language === 'uk');
  return first ?? 'en';
}

/** Serves the built Angular app, one folder per locale (ADR-0003, ADR-0007). */
export async function registerWebApp(app: FastifyInstance, root: string) {
  if (!existsSync(root)) {
    app.log.warn('Web build not found; serving the API only');
    return;
  }

  await app.register(fastifyStatic, {
    root,
    cacheControl: false,
    setHeaders: (reply, filePath) => {
      reply.header(
        'Cache-Control',
        HASHED_FILE.test(filePath) ? 'public, max-age=31536000, immutable' : 'no-cache',
      );
    },
  });

  app.get('/', (request, reply) =>
    reply
      .header('Vary', 'Accept-Language')
      .header('Cache-Control', 'no-cache')
      .redirect(`/${preferredLocale(request.headers['accept-language'])}/`),
  );

  app.setNotFoundHandler((request, reply) => {
    const pathname = request.url.split('?', 1)[0] ?? '';
    const locale = /^\/(en|uk)(?:\/|$)/.exec(pathname)?.[1];
    const isPage = request.method === 'GET' && path.extname(pathname) === '';
    if (locale && isPage) return reply.sendFile(`${locale}/index.html`);
    return reply.code(404).send({ error: 'not_found' });
  });
}
