import { expect, inject, it } from 'vitest';
import { buildApp } from '../src/app.ts';
import { connect } from '../src/db/client.ts';

it('streams events and ends the stream when the server shuts down', async () => {
  const { db, close } = connect(inject('databaseUrl'), console.error);
  const app = await buildApp({ db, webRoot: '/does-not-exist' });
  const address = await app.listen({ host: '127.0.0.1', port: 0 });

  const response = await fetch(`${address}/api/spike/stream`);
  expect(response.headers.get('content-type')).toBe('text/event-stream');

  const body = response.text();
  await app.close();
  expect(await body).toMatch(/^id: 1\ndata: /);
  await close();
});
