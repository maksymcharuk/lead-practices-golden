import { loadConfig } from '../config.ts';
import { connect } from './client.ts';
import { runMigrations } from './migrations.ts';

const { db, close } = connect(loadConfig().databaseUrl, console.error);
try {
  await runMigrations(db);
  console.log('Migrations applied');
} finally {
  await close();
}
