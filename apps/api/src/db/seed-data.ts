import type { Database } from './client.ts';
import { users } from './schema.ts';

// Synthetic people only (ADR-0006). Fixed IDs make seeding repeatable.
const sampleUsers: (typeof users.$inferInsert)[] = [
  {
    id: '00000000-0000-4000-8000-000000000001',
    displayName: 'Sample Dispatcher',
    role: 'dispatcher',
  },
  {
    id: '00000000-0000-4000-8000-000000000002',
    displayName: 'Sample Technician One',
    role: 'technician',
  },
  {
    id: '00000000-0000-4000-8000-000000000003',
    displayName: 'Sample Technician Two',
    role: 'technician',
  },
];

export async function seed(db: Database) {
  await db.insert(users).values(sampleUsers).onConflictDoNothing();
}
