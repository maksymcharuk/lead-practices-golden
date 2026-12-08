import type { FastifyRequest, FastifyServerOptions } from 'fastify';

/**
 * Database errors can carry query parameters in their message, so only the type, code and
 * stack frames are logged (ADR-0006).
 */
export function describeError(error: Error & { code?: unknown }) {
  return {
    type: error.name,
    message: '[redacted]',
    code: typeof error.code === 'string' ? error.code : undefined,
    stack: (error.stack ?? '')
      .split('\n')
      .filter((line) => /^\s+at /.test(line))
      .join('\n'),
  };
}

/** Leaves out query strings, headers and IP addresses. */
function describeRequest(request: FastifyRequest) {
  return { method: request.method, path: request.url.split('?', 1)[0] };
}

export const loggerOptions = {
  level: 'info',
  serializers: { err: describeError, req: describeRequest },
} satisfies FastifyServerOptions['logger'];
