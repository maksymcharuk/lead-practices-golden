# ADR-0008: Fastify API with PostgreSQL in one repository

- Status: Accepted
- Date: 2026-12-07
- Deciders: Maksym Charuk

## Context
The project first planned a mocked API. The lead wants a real API with a real database. The API must handle REST, SSE, cookie sessions, duplicate requests and version conflicts (ADR-0005, ADR-0006). This also meets the revisit trigger in ADR-0002: a second app now needs shared code.

Criteria: one language for the team, types and validation shared with the web app, small enough to keep the focus on frontend practices.

## Options considered
1. **Fastify, Drizzle and PostgreSQL in npm workspaces**: small, TypeScript throughout, SQL stays visible. The team sets its own structure.
2. **NestJS with an ORM**: modules and dependency injection feel familiar to Angular developers, but it brings more framework than a few endpoints need.
3. **A backend service such as Supabase, called from the browser**: little code, but it hides the API design, session and sync practices we want to show.
4. **Keep the mock API**: least work, but does not meet the requirement.

## Decision
We will build a real API with PostgreSQL, using option 1:
- `apps/web`: the Angular app, still a modular monolith as in ADR-0002
- `apps/api`: Fastify, Drizzle and SQL migrations
- `packages/contracts`: zod schemas used by both sides

npm workspaces are enough for three packages, so we add no Nx or Turborepo. MSW is used only in web component tests, through `msw/node`, with responses built from the shared schemas. API tests and E2E use a real PostgreSQL database.

Live events go from the API to its SSE clients in memory, because there is one API instance. Their sequence numbers are stored in the database, so clients can catch up after a restart.

## Consequences
- Positive: offline, conflict and reconnect behaviour is tested against the real thing.
- Negative: more to build in milestone 1, and developers need Docker or another local PostgreSQL.
- Follow-ups: migrations must work with the previous release, so that a rollback is safe.
- Revisit when: the API needs more than one instance (move events to a shared channel), or builds become slow enough to need caching.
