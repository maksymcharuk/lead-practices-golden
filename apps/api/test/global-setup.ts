import pg from 'pg';
import type { TestProject } from 'vitest/node';
import { loadConfig } from '../src/config.ts';
import { connect } from '../src/db/client.ts';
import { runMigrations } from '../src/db/migrations.ts';

declare module 'vitest' {
  export interface ProvidedContext {
    databaseUrl: string;
  }
}

/** Creates an empty, migrated database for the run and drops it afterwards. */
export default async function setup(project: TestProject) {
  const adminUrl = loadConfig().databaseUrl;
  const name = `vitest_${process.pid}`;
  const testUrl = new URL(adminUrl);
  testUrl.pathname = `/${name}`;

  const admin = new pg.Client({ connectionString: adminUrl });
  await admin.connect();
  await admin.query(`create database ${name}`);
  const teardown = async () => {
    await admin.query(`drop database ${name} with (force)`);
    await admin.end();
  };

  try {
    const { db, close } = connect(testUrl.href, console.error);
    await runMigrations(db).finally(close);
  } catch (error) {
    await teardown();
    throw error;
  }

  project.provide('databaseUrl', testUrl.href);
  return teardown;
}
