import type { ServerResponse } from 'node:http';
import type { FastifyInstance } from 'fastify';

const HEARTBEAT_MS = 15_000;
const MAX_STREAMS = 20;

/**
 * Temporary: shows how long the free host keeps a stream open (ADR-0003). Remove after the spike.
 * It never queries the database.
 */
export function registerSpikeStream(app: FastifyInstance) {
  const streams = new Set<ServerResponse>();

  app.get('/api/spike/stream', (_request, reply) => {
    if (streams.size >= MAX_STREAMS) return reply.code(503).send({ error: 'too_many_streams' });

    reply.hijack();
    const stream = reply.raw;
    stream.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' });

    let id = 0;
    const send = () => {
      id += 1;
      stream.write(`id: ${id}\ndata: ${new Date().toISOString()}\n\n`);
    };
    send();
    const timer = setInterval(send, HEARTBEAT_MS);
    streams.add(stream);
    stream.on('close', () => {
      clearInterval(timer);
      streams.delete(stream);
    });
    return reply;
  });

  // Open streams would otherwise keep the server from shutting down.
  app.addHook('preClose', () => {
    for (const stream of streams) stream.end();
  });
}
