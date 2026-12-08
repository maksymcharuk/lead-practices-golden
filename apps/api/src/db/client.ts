import { drizzle } from 'drizzle-orm/node-postgres';
import pg from 'pg';

export function connect(databaseUrl: string, onIdleError: (error: Error) => void) {
  const pool = new pg.Pool({ connectionString: databaseUrl, connectionTimeoutMillis: 10_000 });
  // Neon closes idle connections when it scales to zero. Without a listener that would crash Node.
  pool.on('error', onIdleError);
  return { db: drizzle({ client: pool }), close: () => pool.end() };
}

export type Database = ReturnType<typeof connect>['db'];
