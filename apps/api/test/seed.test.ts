import { afterAll, expect, inject, it } from 'vitest';
import { connect } from '../src/db/client.ts';
import { users } from '../src/db/schema.ts';
import { seed } from '../src/db/seed-data.ts';

const { db, close } = connect(inject('databaseUrl'), console.error);
afterAll(close);

it('can run twice without duplicating data', async () => {
  await seed(db);
  const first = await db.select().from(users);
  await seed(db);
  expect(first.length).toBeGreaterThan(0);
  expect(await db.select().from(users)).toHaveLength(first.length);
});
