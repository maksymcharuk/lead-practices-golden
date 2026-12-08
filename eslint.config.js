import eslint from '@eslint/js';
import angular from 'angular-eslint';
import boundaries from 'eslint-plugin-boundaries';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores([
    'apps/web/src/index.html',
    '**/dist/',
    '**/.angular/',
    '**/.wrangler/',
    '**/playwright-report/',
    '**/test-results/',
  ]),
  eslint.configs.recommended,
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.strictTypeChecked],
    languageOptions: {
      parserOptions: {
        project: [
          'apps/api/tsconfig.json',
          'apps/edge/test/tsconfig.json',
          'apps/web/tsconfig.{app,spec}.json',
          'packages/*/tsconfig.json',
          'e2e/tsconfig.json',
        ],
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/no-extraneous-class': ['error', { allowWithDecorator: true }],
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
    },
  },
  {
    files: ['apps/web/src/**/*.ts'],
    extends: [angular.configs.tsRecommended],
    processor: angular.processInlineTemplates,
    plugins: { boundaries },
    settings: {
      'import/resolver': { typescript: { project: 'apps/web/tsconfig.app.json' } },
      'boundaries/elements': [
        { type: 'shared', pattern: 'apps/web/src/app/shared' },
        { type: 'domain', pattern: 'apps/web/src/app/*' },
      ],
    },
    rules: {
      '@angular-eslint/prefer-on-push-component-change-detection': 'error',
      // A domain may use shared code but never another domain (ADR-0002).
      'boundaries/dependencies': [
        'error',
        {
          default: 'allow',
          policies: [
            {
              from: { element: { type: 'domain' } },
              disallow: { to: { element: { type: 'domain' } } },
              message: 'A domain must not import from another domain. Move shared code to shared/.',
            },
            {
              from: { element: { type: 'shared' } },
              disallow: { to: { element: { type: 'domain' } } },
              message: 'Shared code must not depend on a domain.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['apps/web/src/app/**/*.html', 'apps/web/src/app/**/*.ts/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {
      '@angular-eslint/template/i18n': ['error', { ignoreAttributes: ['hreflang'] }],
    },
  },
);
