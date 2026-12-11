import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import { buildApp } from '../src/app.ts';
import { connect } from '../src/db/client.ts';

const originSecret = 'test-secret-that-is-at-least-32-characters';
const { db, close } = connect(inject('databaseUrl'), console.error);
let app: Awaited<ReturnType<typeof buildApp>>;

beforeAll(async () => {
  app = await buildApp({ db, webRoot: '/does-not-exist', version: '1.2.3', originSecret });
});

afterAll(async () => {
  await app.close();
  await close();
});

describe('origin guard', () => {
  it('accepts requests with the secret', async () => {
    const headers = { 'x-origin-secret': originSecret };
    expect((await app.inject({ url: '/api/status', headers })).statusCode).toBe(200);
  });

  it.each(['/api/status', '/%61pi/status', '/api/unknown'])(
    'rejects %s without the secret',
    async (url) => {
      expect((await app.inject(url)).statusCode).toBe(403);
    },
  );

  it('rejects a wrong secret', async () => {
    const headers = { 'x-origin-secret': 'wrong' };
    expect((await app.inject({ url: '/api/status', headers })).statusCode).toBe(403);
  });

  it('lets the host and the deploy check health without the secret', async () => {
    const response = await app.inject('/api/health');
    expect(response.json()).toEqual({ status: 'ok', version: '1.2.3' });
  });
});
