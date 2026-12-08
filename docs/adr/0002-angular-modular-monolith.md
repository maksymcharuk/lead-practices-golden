# ADR-0002: Angular 22 as a modular monolith

- Status: Accepted, extended by ADR-0008 (adds an API and npm workspaces)
- Date: 2026-12-07
- Deciders: Maksym Charuk

## Context
Three people will maintain one app for about 1,000 users over several years. The `lead-practices` skills cover Angular in depth, and this repo has to demonstrate them.

Criteria: coverage of the practices, long-term maintenance cost, fit for a team of three.

## Options considered
1. **Angular, one app with domain folders**: matches the Angular skills; router, forms, i18n and service worker are first-party. Opinionated, with regular major upgrades.
2. **React with Vite**: larger ecosystem, but the team must choose and maintain more libraries, and the Angular skills would go undemonstrated.
3. **Angular in an Nx monorepo or as micro-frontends**: stronger isolation and independent deploys, but tooling cost with no second app or team to benefit.

## Decision
We will build one Angular 22 app in strict TypeScript, organised by domain, with import boundaries enforced by ESLint. It best covers the practices and has the lowest overhead for this team.

We will use Node 24, because Node 22 reaches end of life in April 2027. Tests run on Vitest (the Angular CLI default, faster than Karma and needing less setup than Jest) and Playwright (chosen over Cypress for its WebKit support).

## Consequences
- Positive: one build, one deploy, few third-party choices.
- Negative: boundaries rely on lint rules, not package isolation. Playwright's WebKit is not iOS Safari, so real-device checks are still needed.
- Follow-ups: apply each Angular major within its support window.
- Revisit when: a second app needs shared code, or more than 2 teams contribute.
