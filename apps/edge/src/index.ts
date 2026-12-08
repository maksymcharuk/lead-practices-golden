export interface Env {
  ASSETS: Pick<Fetcher, 'fetch'>;
  API_ORIGIN: string;
  ORIGIN_SECRET: string;
}

const ORIGIN_SECRET_HEADER = 'X-Origin-Secret';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/')) return forwardToApi(request, url, env);
    if (url.pathname === '/') return redirectToLocale(request, url);
    return serveClientRoute(request, url, env);
  },
};

/** The browser only ever talks to this origin, so cookies stay first-party (ADR-0006). */
function forwardToApi(request: Request, url: URL, env: Env): Promise<Response> {
  const target = new URL(url.pathname + url.search, env.API_ORIGIN);
  const forwarded = new Request(target, request);
  // Always overwritten, so a visitor cannot supply their own value.
  forwarded.headers.set(ORIGIN_SECRET_HEADER, env.ORIGIN_SECRET);
  // Returning the response unread keeps Server-Sent Events streaming.
  return fetch(forwarded, { redirect: 'manual' });
}

function redirectToLocale(request: Request, url: URL): Response {
  const locale = preferredLocale(request.headers.get('Accept-Language') ?? '');
  return new Response(null, {
    status: 302,
    headers: {
      Location: `/${locale}/${url.search}`,
      Vary: 'Accept-Language',
      'Cache-Control': 'no-cache',
    },
  });
}

function preferredLocale(acceptLanguage: string): string {
  // Browsers list languages in order of preference.
  const supported = acceptLanguage
    .split(',')
    .map((entry) => entry.trim().slice(0, 2).toLowerCase())
    .find((language) => language === 'en' || language === 'uk');
  return supported ?? 'en';
}

/** Angular handles paths such as /uk/visits/1, so they all get that language's index page. */
async function serveClientRoute(request: Request, url: URL, env: Env): Promise<Response> {
  const locale = /^\/(en|uk)\//.exec(url.pathname)?.[1];
  const isPage = request.method === 'GET' || request.method === 'HEAD';
  const isFile = /\.[^/]+$/.test(url.pathname);
  if (!locale || !isPage || isFile) return new Response('Not found', { status: 404 });
  return env.ASSETS.fetch(new Request(new URL(`/${locale}/`, url), request));
}
