import { expect, it } from 'vitest';
import { loadConfig } from '../src/config.ts';
import { describeError } from '../src/logging.ts';

it('refuses to start in production without a database URL', () => {
  expect(() => loadConfig({ NODE_ENV: 'production' })).toThrow('DATABASE_URL');
});

it('keeps error messages, which may hold personal data, out of the logs', () => {
  const error = new Error('Failed query\nparams: Jane Sample, 555-0100');
  const logged = JSON.stringify(describeError(error));
  expect(logged).not.toContain('Jane Sample');
  expect(logged).toContain('config-logging.test.ts');
});
