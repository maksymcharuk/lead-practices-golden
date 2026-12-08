import { loadConfig } from '../config.ts';
import { connect } from './client.ts';
import { seed } from './seed-data.ts';

const { db, close } = connect(loadConfig().databaseUrl, console.error);
try {
  await seed(db);
  console.log('Synthetic data loaded');
} finally {
  await close();
}
