# Delivery plan: lead-practices-golden

_Last updated: 2026-12-13 · Owner: Maksym Charuk (lead)_

## Goal and success metrics
- Outcome: a developer or lead can open this repo and see each `lead-practices` convention applied in a realistic app.

| Metric | Baseline | Target | By |
|---|---|---|---|
| Applicable `dev-*` and `delivery-*` skills with a linked example in `docs/practice-map.md` | 0 | 100% | End of milestone 3 |
| axe violations on key flows | n/a | 0 | Milestone 1 onwards |
| Time from clone to first merged PR for a new developer | n/a | 3 working days or less | Milestone 2 |

## Scope
- In: a real API with a PostgreSQL database, demo sign-in, live visit board, visit details and updates, offline use with sync, English and Ukrainian.
- Out: real customer data, paid services, a real identity provider, native apps, payments, maps and route planning.
- Assumptions:
  - The example domain is a field-service visit board, confirmed by the lead.
  - The team of a lead and two full-time developers is hypothetical. The estimates are for that team; one person will need longer.
  - Free plans stay available on their current terms (ADR-0003).
  - "Sensitive data" means personal contact details. Health or payment data would need a new review of ADR-0006.

## Milestones
There is no hard deadline. Estimates are ranges with a confidence level; re-forecast at each milestone from actual throughput.

| # | Milestone | Contents (thin vertical slices) | Estimate | Target |
|---|---|---|---|---|
| 1 | Walking skeleton | Web and API scaffold with green CI, database, demo sign-in, read-only visit list in both languages, staging and production with automatic deploys, error reporting | 4-5 wks, 70% | 2027-01-04 at the earliest |
| 2 | Live and offline | Assign a visit, live updates over SSE, offline visit list, offline status updates with sync and conflict handling | 4-7 wks, 60% | Set after milestone 1 |
| 3 | Reference quality | Real-user monitoring, SLOs, security review, completed practice map, onboarding guide | 3-5 wks, 50% | Set after milestone 2 |

### Milestone 1: first tasks
1. **Done.** Scaffold the three workspaces (Angular 22, Fastify, contracts) with every script listed in `CLAUDE.md`, strict compiler options, lint boundaries, the bundle budget and a first migration. Done when CI is green.
2. **Done, see the results in ADR-0003.** Hosting spike, 1 day at most: deploy the scaffold to Render with a Neon database. Check SSE, sleep and wake-up, and whether a card is needed. Accept or replace ADR-0003 based on the result.
3. **In progress.** Build the production setup in ADR-0009, in small pull requests: API image (done), Worker (done), staging (done), production, then security scanning. Remove the single-service setup once production works.
4. Build the read-only visit list end to end: table and synthetic data, shared schema, API endpoint, data-access service, all UI states, English and Ukrainian, component and E2E tests with axe.

## Real-product practices
This is a learning reference, so free plans are accepted with their limits (ADR-0009 lists them). Every other practice is covered as it would be for a client.

| Practice | Milestone |
|---|---|
| Code scanning (CodeQL), Dependabot, secret scanning, GitHub Actions pinned to commit hashes | 1 |
| Container image scanning, SBOM and build provenance for the API image | 1 |
| Separate database role for the running API: it can read and write data, but not change the schema | 1 |
| Sign-in, sessions and server-side permission checks (ADR-0006) | 1 |
| Error tracking with source maps, without personal data | 1 |
| Infrastructure as code for Cloudflare, Render, Neon and GitHub settings, replacing dashboard setup | 2 |
| Secret rotation schedule and an access register (who can reach which account) | 2 |
| Logs, metrics, uptime alerts, real-user monitoring and SLOs | 3 |
| Incident process, runbooks, recovery targets and a rehearsed database restore | 3 |
| Load test at expected peak traffic; manual accessibility audit with a screen reader | 3 |
| Privacy review: records of processing, data processing agreements, data kept in the EU | 3 |
| Web previews for each pull request | 3 |
| Handover package: transfer checklist, accounts owned by the client, all secrets rotated at transfer | 3 |

## Risks
| Risk | Likelihood | Impact | Mitigation | Owner |
|---|---|---|---|---|
| Free hosting sleeps and ends open SSE streams (confirmed), or changes its terms | High | Medium | Keep-awake request while the board is visible; reconnect and catch up by design; standard Node and PostgreSQL so we can move (ADR-0003) | Lead |
| Visitors misuse the public demo | Medium | Medium | Synthetic data only, rate limits, regular data reset (ADR-0006) | Lead |
| iOS Safari evicts IndexedDB or suspends the app, losing unsynced changes | Medium | High | Show the unsynced count, flush on start, focus and reconnect, test on a real iPhone (ADR-0005) | Lead |
| Personal data on a lost or shared device | Medium | High | Store the minimum, expire it, clear it on logout (ADR-0006) | Lead |
| Concurrent edits silently overwrite each other | Medium | High | Version every visit; surface conflicts to the user (ADR-0005) | Lead |
| Test mocks drift from the real API | Medium | Medium | Build MSW responses from the shared schemas; E2E uses the real API | Lead |
| Backend work crowds out the frontend practices | Medium | Medium | Keep the API to what the key flows need (ADR-0008) | Lead |
| Ukrainian text breaks layouts or lags behind English | Medium | Low | Fail the build on missing translations; run E2E in both languages | Lead |
| Scope grows to fit every practice into the app | High | Medium | Mark a practice "not applicable" in the map rather than invent a feature for it | Lead |

## Dependencies
| Needs | From | By when | Status |
|---|---|---|---|
| Product domain confirmed | Lead | Before milestone 1, task 4 | Done |
| GitHub repository with required CI checks on `main` | Lead | Milestone 1, task 1 | Open |
| Free Render and Neon accounts | Lead | Milestone 1, task 2 | Done |
| Free Cloudflare account | Lead | Milestone 1, task 3 | Done |
| Deploy credentials in GitHub | Lead | Milestone 1, task 3 | Open |
| Ukrainian translation reviewer | Lead | Milestone 1, task 4 | Done |

## Cadence
- Weekly planning and demo; the lead updates this plan afterwards.
- Release: continuous, on every merge to `main`, through staging once ADR-0009 is in place. Rollback: redeploy the previous release or turn the feature flag off.
