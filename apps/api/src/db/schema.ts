import { pgEnum, pgTable, text, uuid } from 'drizzle-orm/pg-core';

export const userRole = pgEnum('user_role', ['dispatcher', 'technician']);

/** Sample people that visitors can sign in as (ADR-0006). */
export const users = pgTable('users', {
  id: uuid().primaryKey(),
  displayName: text('display_name').notNull(),
  role: userRole().notNull(),
});
