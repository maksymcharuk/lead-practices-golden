import { fileURLToPath } from 'node:url';
import { buildApp } from './app.ts';
import { loadConfig } from './config.ts';
import { connect } from './db/client.ts';
import { describeError, loggerOptions } from './logging.ts';

const config = loadConfig();
const { db, close } = connect(config.databaseUrl, (error) => {
  console.warn('Idle database connection closed', describeError(error));
});
const webRoot = fileURLToPath(new URL('../../web/dist/web/browser', import.meta.url));
const app = await buildApp({
  db,
  webRoot,
  version: config.version,
  originSecret: config.originSecret,
  logger: loggerOptions,
});
app.addHook('onClose', close);

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => void app.close());
}

await app.listen({ host: config.host, port: config.port });
