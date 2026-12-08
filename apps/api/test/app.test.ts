import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { systemStatusSchema } from '@app/contracts';
import { afterAll, beforeAll, describe, expect, inject, it } from 'vitest';
import { buildApp } from '../src/app.ts';
import { connect } from '../src/db/client.ts';

const { db, close } = connect(inject('databaseUrl'), console.error);
let webRoot: string;
let app: Awaited<ReturnType<typeof buildApp>>;

beforeAll(async () => {
  webRoot = await mkdtemp(path.join(tmpdir(), 'web-'));
  for (const locale of ['en', 'uk']) {
    await mkdir(path.join(webRoot, locale));
    await writeFile(path.join(webRoot, locale, 'index.html'), `index ${locale}`);
    await writeFile(path.join(webRoot, locale, 'main-ABCD1234.js'), '');
  }
  app = await buildApp({ db, webRoot });
});

afterAll(async () => {
  await app.close();
  await close();
  await rm(webRoot, { recursive: true });
});

describe('GET /api/status', () => {
  it('reports a reachable database', async () => {
    const response = await app.inject('/api/status');
    expect(response.statusCode).toBe(200);
    expect(systemStatusSchema.parse(response.json()).database).toBe('up');
    expect(response.headers['cache-control']).toBe('no-store');
  });

  it('reports an unreachable database instead of failing', async () => {
    const missingDatabase = new URL(inject('databaseUrl'));
    missingDatabase.pathname = '/does_not_exist';
    const broken = connect(missingDatabase.href, console.error);
    const brokenApp = await buildApp({ db: broken.db, webRoot });
    const response = await brokenApp.inject('/api/status');
    expect(response.statusCode).toBe(200);
    expect(systemStatusSchema.parse(response.json()).database).toBe('down');
    await brokenApp.close();
    await broken.close();
  });
});

describe('web app', () => {
  it.each([
    ['uk-UA,uk;q=0.9,en;q=0.8', '/uk/'],
    ['en-GB,uk;q=0.5', '/en/'],
    ['de-DE', '/en/'],
  ])('redirects / for Accept-Language "%s" to %s', async (language, location) => {
    const response = await app.inject({ url: '/', headers: { 'accept-language': language } });
    expect(response.statusCode).toBe(302);
    expect(response.headers.location).toBe(location);
  });

  it('serves the matching index page for client-side routes, without long-term caching', async () => {
    const response = await app.inject('/uk/visits/1?filter=today');
    expect(response.body).toBe('index uk');
    expect(response.headers['cache-control']).toBe('no-cache');
  });

  it('caches hashed files for a year', async () => {
    const response = await app.inject('/en/main-ABCD1234.js');
    expect(response.headers['cache-control']).toBe('public, max-age=31536000, immutable');
  });

  it.each(['/api/unknown', '/en/missing-ABCD1234.js', '/unknown'])(
    'returns 404 for %s',
    async (url) => {
      expect((await app.inject(url)).statusCode).toBe(404);
    },
  );
});
