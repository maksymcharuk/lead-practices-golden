import { AxeBuilder } from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const locales = [
  {
    code: 'en',
    heading: 'System status',
    working: 'The API and the database are working.',
  },
  {
    code: 'uk',
    heading: 'Стан системи',
    working: 'API і база даних працюють.',
  },
];

for (const { code, heading, working } of locales) {
  test.describe(code, () => {
    test.use({ locale: code });

    test('opens in the browser language and reaches the API and database @smoke', async ({
      page,
    }) => {
      const problems: string[] = [];
      page.on('console', (message) => {
        if (message.type() === 'error') problems.push(message.text());
      });
      page.on('pageerror', (error) => problems.push(error.message));

      await page.goto('/');

      await expect(page).toHaveURL(`/${code}/`);
      await expect(page.locator('html')).toHaveAttribute('lang', code);
      await expect(page.getByRole('heading', { level: 1, name: heading })).toBeVisible();
      await expect(page.getByText(working)).toBeVisible();
      // Also catches anything the Content Security Policy blocks.
      expect(problems).toEqual([]);
    });

    for (const colorScheme of ['light', 'dark'] as const) {
      test(`has no axe violations in ${colorScheme} mode`, async ({ page }) => {
        await page.emulateMedia({ colorScheme });
        await page.goto(`/${code}/`);
        await expect(page.getByText(working)).toBeVisible();
        const { violations } = await new AxeBuilder({ page }).analyze();
        expect(violations).toEqual([]);
      });
    }
  });
}

test('switches language', async ({ page }) => {
  await page.goto('/en/');
  await page.getByRole('link', { name: 'Українська' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Стан системи' })).toBeVisible();
});
