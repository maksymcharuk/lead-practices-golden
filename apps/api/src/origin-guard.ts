import { createHash, timingSafeEqual } from 'node:crypto';
import type { FastifyInstance } from 'fastify';

const sha256 = (value: string) => createHash('sha256').update(value).digest();

/** Accepts only requests that came through our Cloudflare Worker (ADR-0009). */
export function registerOriginGuard(app: FastifyInstance, secret: string) {
  const expected = sha256(secret);

  app.addHook('onRequest', async (request, reply) => {
    // Compare the matched route, not the raw URL, which can be written in several ways.
    if (request.routeOptions.url === '/api/health') return;
    const received = request.headers['x-origin-secret'];
    // Hashing gives both sides the same length, which timingSafeEqual needs.
    if (typeof received === 'string' && timingSafeEqual(sha256(received), expected)) return;
    await reply.code(403).send({ error: 'forbidden' });
  });
}
