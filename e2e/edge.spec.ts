import { expect, test } from '@playwright/test';

test('opens a deep link with the security headers in place @smoke', async ({ page }) => {
  const response = await page.goto('/uk/any/client/route');
  expect(response?.status()).toBe(200);
  expect(response?.headers()['content-security-policy']).toContain("script-src 'self'");
  expect(response?.headers()['x-content-type-options']).toBe('nosniff');
  await expect(page.locator('html')).toHaveAttribute('lang', 'uk');
});

test('caches scripts for a year but always checks pages for updates', async ({ request }) => {
  const index = await request.get('/en/');
  expect(index.headers()['cache-control']).toContain('max-age=0');

  const script = /src="(main-[^"]+\.js)"/.exec(await index.text())?.[1];
  expect(script).toBeDefined();
  const response = await request.get(`/en/${script ?? ''}`);
  expect(response.headers()['cache-control']).toBe('public, max-age=31536000, immutable');
});
