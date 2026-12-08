import { afterEach, describe, expect, it, vi } from 'vitest';
import worker, { type Env } from '../src/index.ts';

const assets = vi.fn((request: Request) => Promise.resolve(new Response(request.url)));
const env = {
  ASSETS: { fetch: assets },
  API_ORIGIN: 'https://api.example',
  ORIGIN_SECRET: 'secret',
} as unknown as Env;

const visit = (path: string, init?: RequestInit) =>
  worker.fetch(new Request(`https://app.example${path}`, init), env);

afterEach(() => {
  vi.unstubAllGlobals();
  assets.mockClear();
});

describe('API requests', () => {
  function stubApi() {
    const api = vi.fn((request: Request) => Promise.resolve(new Response(request.url)));
    vi.stubGlobal('fetch', api);
    return api;
  }

  it('forwards the path, query, method and cookies to the API', async () => {
    const api = stubApi();
    await visit('/api/visits?day=today', {
      method: 'POST',
      body: '{}',
      headers: { Cookie: 'a=b' },
    });
    const forwarded = api.mock.calls[0]?.[0];
    expect(forwarded?.url).toBe('https://api.example/api/visits?day=today');
    expect(forwarded?.method).toBe('POST');
    expect(forwarded?.headers.get('Cookie')).toBe('a=b');
  });

  it('replaces an origin secret sent by the visitor', async () => {
    const api = stubApi();
    await visit('/api/status', { headers: { 'X-Origin-Secret': 'guess' } });
    expect(api.mock.calls[0]?.[0].headers.get('X-Origin-Secret')).toBe('secret');
  });

  it('cannot be pointed at another host', async () => {
    const api = stubApi();
    await visit('/api//evil.example/');
    expect(new URL(api.mock.calls[0]?.[0].url ?? '').host).toBe('api.example');
  });
});

describe('pages', () => {
  it.each([
    ['uk-UA,uk;q=0.9,en;q=0.8', '/uk/'],
    ['en-GB,uk;q=0.5', '/en/'],
    ['de-DE', '/en/'],
  ])('redirects / for Accept-Language "%s" to %s', async (language, location) => {
    const response = await visit('/', { headers: { 'Accept-Language': language } });
    expect(response.status).toBe(302);
    expect(response.headers.get('Location')).toBe(location);
  });

  it('serves the matching index page for client-side routes', async () => {
    const response = await visit('/uk/visits/1?filter=today');
    expect(await response.text()).toBe('https://app.example/uk/');
  });

  it.each(['/unknown', '/en/missing.js'])('returns 404 for %s', async (path) => {
    expect((await visit(path)).status).toBe(404);
    expect(assets).not.toHaveBeenCalled();
  });
});
