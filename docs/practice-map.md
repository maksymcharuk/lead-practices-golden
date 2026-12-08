# Practice map

Where each `lead-practices` skill is applied in this repo. Add a row when a change demonstrates a practice. If a skill doesn't fit the app, list it as not applicable with the reason.

| Skill | Example |
|---|---|
| `delivery-ci-pipeline-quality-gates` | [CI workflow](../.github/workflows/ci.yml) |
| `delivery-cloud-hosting-config` | [API image](../apps/api/Dockerfile): non-root, only production files; [smoke test](../scripts/smoke-test-api-image.sh); [Worker](../apps/edge/src/index.ts) in front of the CDN files |
| `delivery-release-deployment` | [Deploy workflow](../.github/workflows/deploy.yml): one tested build, migrations first, live tests; [rollback](deployment.md#roll-back) |
| `dev-a11y-wcag-keyboard-aria` | [Status page](../apps/web/src/app/system/feature/status-page.html): live region, focus kept while loading; [axe checks](../e2e/status.spec.ts) |
| `dev-angular-components-di` | [Container](../apps/web/src/app/system/feature/status-page.ts) and [presentational](../apps/web/src/app/system/ui/status-summary.ts) components |
| `dev-angular-state`, `dev-state-data-flow` | [Status store](../apps/web/src/app/system/data-access/status-store.ts): private signal, status as a union |
| `dev-angular-testing`, `dev-testing-writing-tests` | [Status page tests](../apps/web/src/app/system/feature/status-page.spec.ts) |
| `dev-api-http-caching` | [Static file headers](../apps/edge/_headers): immutable hashed files, `no-cache` pages |
| `dev-arch-frontend-patterns` | [Domain boundaries](../eslint.config.js) enforced by ESLint |
| `dev-lang-typescript-types` | [Shared contracts](../packages/contracts/src/index.ts), validated at runtime |
| `dev-perf-web-vitals` | [Bundle budget](../apps/web/angular.json) |
| `dev-security-frontend` | [Content Security Policy and Trusted Types](../apps/edge/_headers), [origin guard](../apps/api/src/origin-guard.ts), [log redaction](../apps/api/src/logging.ts) |
| `dev-web-css-architecture` | [Design tokens](../apps/web/src/tokens.css) with light and dark themes |
| `lead-decision-records` | [ADRs](adr/) |
