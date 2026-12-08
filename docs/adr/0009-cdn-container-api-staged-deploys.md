# ADR-0009: CDN for the web app, container for the API, staged deploys

- Status: Accepted, supersedes ADR-0003
- Date: 2026-12-08
- Deciders: Maksym Charuk

## Context
ADR-0003 chose one Render service for both the web app and the API, because it was the simplest free setup. But this repo is an example for real products, so its delivery setup has to show good practice too. The single service falls short in four ways:
- Static files come from one server in Frankfurt, and nothing loads while it sleeps.
- A merge goes straight to production, with no staging environment.
- Render rebuilds the code, so production does not run the build that CI tested.
- Migrations run when the app starts, so a failed migration and a failed start look the same.

Criteria: what a real product team would do, no paid services, one origin for the browser (ADR-0006), parts that can be replaced. Free-plan terms were checked in the providers' documentation on 2026-12-08.

## Options considered
1. **Cloudflare Worker with static assets, API container on Render, Neon**: files are served from the CDN, and the Worker forwards `/api` so the browser sees one origin. Static requests are free, and the free plan allows 100,000 Worker requests a day. Adds a third provider.
2. **Render static site plus Render API**: one provider fewer, but its documentation does not say whether `/api` rewrites support streaming.
3. **A VPS running everything**: full control and no sleep, but we would patch, secure and monitor a server ourselves, usually for a fee. Teams this size normally use a managed platform.
4. **Keep the single service**: simplest, but has the four gaps above.

## Decision
We will use option 1.

```
Browser ──> Cloudflare Worker ──> static files (CDN)
                  └── /api/* ──> Render container ──> Neon PostgreSQL
```

**Environments:** staging and production, each with its own Worker, Render service, Neon branch and secrets.

**Pipeline,** run by GitHub Actions on every merge to `main`:
1. Run the existing CI checks.
2. Build once: the web files, and an API image in GitHub Container Registry identified by its digest.
3. Staging: apply migrations, deploy the API image, deploy the web files, run the browser tests against the live site.
4. Production: the same steps with the same image and files, then a short smoke test. This starts automatically if staging passes.

**Security:**
- The Worker adds a secret header, and the API rejects requests without it, so nobody can bypass the CDN. Only the health check is exempt.
- Deploy credentials live in GitHub environments, and only `main` can use them.
- Migrations use Neon's direct connection; the running API uses the pooled one.
- CodeQL, Dependabot and secret scanning run on the repo.

## Consequences
- Positive: the page loads quickly worldwide even while the API sleeps, and production only gets what passed on staging.
- Negative: three providers and more configuration. The API and web app deploy one after the other, so the API must always support the previous web version.
- Accepted limits of free plans, which a real product would pay to remove: the API sleeps when idle, runs as a single instance and has no uptime guarantee. Neon keeps only 6 hours of restore history. Both API services share 750 hours a month, so they cannot both stay awake all month.
- Checked locally: SSE events pass through the Worker without buffering, and the API notices within about 3 seconds when a client leaves.
- Follow-ups: repeat that check on staging; repeat the sleep measurements from ADR-0003, whose keep-awake and reconnect rules still apply.
- Follow-ups: web previews for pull requests in milestone 3.
- Revisit when: real users depend on the app, or a custom domain is added.
