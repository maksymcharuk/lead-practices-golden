# lead-practices-golden

Reference app that shows the `lead-practices` conventions in working code, for developers and leads who want to see a practice applied before adopting it. Success: every applicable `dev-*` and `delivery-*` skill has at least one linked example in this repo by the end of milestone 3.

Example domain (assumption, see the delivery plan): a field-service **visit board**. Dispatchers assign visits and watch progress live; technicians view and update their visits, including offline. Sized for 1,000 users.

## Stack and architecture
- Angular 22 (standalone, signals, zoneless), strict TypeScript, Node 24 (`.nvmrc`)
- State: signal-based services (ADR-0004). API: REST + Server-Sent Events on Fastify, with PostgreSQL through Drizzle (ADR-0008). Hosting: Cloudflare for the web app, an API container on Render, and Neon, with staging and production (ADR-0009). The original single Render service stays live until production has proved itself (ADR-0003)
- Offline: Angular service worker for the app shell, IndexedDB for visits and the outbox (ADR-0005)
- npm workspaces: `apps/web` (Angular), `apps/api` (Fastify), `apps/edge` (Cloudflare Worker that serves the web build and forwards `/api`), `packages/contracts` (zod schemas shared by both)
- The web app is a modular monolith, see ADR-0002. Folders by domain: `apps/web/src/app/<domain>/{feature,ui,data-access,util}`, shared code in `apps/web/src/app/shared`. Domains may depend on shared, never on another domain's internals. ESLint enforces this.

## Commands
CI runs these same scripts.

| Task | Command |
|---|---|
| Install (CI-exact) | `npm ci` |
| Start local PostgreSQL (Docker) | `npm run db:up` |
| Apply migrations / load synthetic data | `npm run db:migrate` / `npm run db:seed` |
| Web app + API in watch mode | `npm start` |
| Format check | `npm run format:check` |
| Lint | `npm run lint` |
| Typecheck, including templates (`ngc --noEmit`) | `npm run typecheck` |
| Unit, component and API tests, single run (Vitest) | `npm test` |
| Create a migration after changing `apps/api/src/db/schema.ts` | `npm run db:generate -- --name <what_changed>` |
| List all translatable text (then update `messages.uk.xlf`) | `npm run i18n:extract` |
| Production build of the web app, both locales | `npm run build` |
| Build the API image, then test it (needs `DATABASE_URL`) | `npm run image:build`, then `scripts/smoke-test-api-image.sh lead-practices-golden-api` |
| E2E + axe against the production build (Playwright); needs a build and a migrated database | `npm run e2e` |

## Production first
This repo is an example for real products. Choose what a real product team would do, not the shortest route to a demo. Where a free plan forces a compromise, name it in the ADR.

## Code conventions
- Security and cache headers for web files live in `apps/edge/_headers`. Until the single-service setup is removed, `apps/api/src/app.ts` has its own copy of the Content Security Policy: change both.
- Node runs the API's TypeScript directly, without a build. Import with `.ts` extensions and avoid syntax that needs compiling, such as `enum`.
- Import `zod/mini`, not `zod`, in code that reaches the web app. The full version breaks the bundle budget.
- `strict`, `strictTemplates` and `noUncheckedIndexedAccess` on; `unknown` over `any`.
- Validate API responses and SSE messages in the web app's `data-access`, and every request in the API, with the schemas in `packages/contracts`. Components never use `HttpClient` directly.
- MSW is for web component tests only. API tests and E2E use a real PostgreSQL database.
- Change the database only through migrations that still work with the previous release.
- Model async state as a discriminated union (`idle | loading | success | error`).
- Split container components (inject services) from presentational ones (`input()`/`output()` only). Never mutate an input.
- Filters, sort and selected IDs live in the URL.
- Styling: component styles using CSS custom-property tokens; no `!important`, no raw colours or spacing outside the token file.
- Every user-facing string is translatable, in English and Ukrainian. Use ICU plurals (Ukrainian needs `one`, `few`, `many`, `other`) and Angular's locale pipes for dates and numbers.
- Lint rules are team agreements: change them by PR with a reason.

## Sensitive data (ADR-0006)
Customer names, addresses and phone numbers are personal data.
- Synthetic data only in this repo, its fixtures and every deployed environment.
- No personal data in URLs, logs, error reports, analytics or `localStorage`.
- No tokens in browser storage and no secrets in the bundle or the repo.
- With `ORIGIN_SECRET` set, the API rejects every request that did not come through the Worker, except the health check (ADR-0009).
- The API checks permissions on every request; hiding a button is not access control.
- The service worker caches the app shell only, never API responses.
- Logout clears IndexedDB in every tab, after warning about unsynced changes.

## Quality bar
Checked in CI:
- Accessibility: WCAG 2.2 AA; 0 axe violations on key flows.
- Bundle: initial JS at most 500 kB raw, set as an error budget in `apps/web/angular.json`.
- Tests: unit and component tests for logic and UI states; 1 E2E per key flow (sign in, assign a visit, update a visit offline then sync) on Chromium, Firefox and WebKit.
- Security: no high or critical findings from `npm audit`.

Measured on real users from milestone 3: LCP < 2.5 s, INP < 200 ms, CLS < 0.1 at p75.

Browsers: last 2 versions of Chrome, Edge, Firefox and Safari, including iOS Safari. A flaky test is fixed or quarantined with an owner within 48 h.

## Git and review
The team (a lead and two developers) is hypothetical. The review rules below show how such a team would work. While one person maintains the repo, require green CI but not an approval on GitHub, since authors cannot approve their own PRs, and review with `/code-review`.

- Trunk-based; branches live < 2 days; PRs < 400 changed lines where possible.
- 1 approval required. The lead must be author or approver for auth, storage, service worker, CSP and CI changes.
- Label review comments `blocker:`, `suggestion:` or `nit:` and explain the impact.
- Merges to `main` deploy automatically, see `docs/deployment.md`. Unfinished work goes behind a feature flag with an owner and a removal date.
- Work is tracked in GitHub Issues.

## Definition of Done
- Acceptance criteria met and demoed; all CI gates green.
- Tests at the right level, including offline and reconnect behaviour where the feature syncs data.
- Checked with the keyboard, a screen reader spot-check, and in both languages.
- Errors in new flows are reported without personal data.
- ADR or docs updated; the practice the change demonstrates is linked in `docs/practice-map.md`.

## Decisions
ADRs live in `docs/adr/`. Write one when a choice is hard to reverse, affects the whole team, or adds a major dependency.

## Current milestone
See [docs/delivery-plan.md](docs/delivery-plan.md).
