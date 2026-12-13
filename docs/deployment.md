# Deployment

How the setup in [ADR-0009](adr/0009-cdn-container-api-staged-deploys.md) is deployed, configured and rolled back. Until the new production setup has proved itself, the original Render service in `render.yaml` also stays live (ADR-0003).

## What happens on a merge to `main`
1. [CI](../.github/workflows/ci.yml) runs every check, then publishes the tested API image.
2. The [deploy workflow](../.github/workflows/deploy.yml) applies migrations to the staging database.
3. It deploys the API image to Render and waits for the new version.
4. It deploys the web build and the Worker to Cloudflare.
5. It runs the browser tests against the live staging site.
6. If staging passed, it repeats steps 2 to 4 for production with the same image and files, then runs the tests tagged `@smoke`. These must only read data.

Each deploy first checks that the environment's settings are present and well formed, and names any that are not.

A failure stops the pipeline at that step. Earlier steps are not undone, so each migration must also work with the previous release.

## Configuration
Each environment has its own values. Never reuse a secret between environments.

| GitHub environment | Name | Value |
|---|---|---|
| Variable | `APP_URL` | Worker address, without a final slash: `https://lead-practices-golden-<environment>.<subdomain>.workers.dev` for staging, `https://lead-practices-golden.<subdomain>.workers.dev` for production |
| Variable | `API_ORIGIN` | Render address of the API, without a final slash |
| Variable | `CLOUDFLARE_ACCOUNT_ID` | From the Cloudflare dashboard |
| Secret | `CLOUDFLARE_API_TOKEN` | Token from the "Edit Cloudflare Workers" template, limited to this account |
| Secret | `RENDER_DEPLOY_HOOK` | From the Render service's settings |
| Secret | `DATABASE_URL_DIRECT` | Neon direct connection string, for migrations |
| Secret | `ORIGIN_SECRET` | Random value of at least 32 characters |

| Render service | Value |
|---|---|
| Image | `ghcr.io/maksymcharuk/lead-practices-golden-api:<environment>` |
| Health check path | `/api/health` |
| `DATABASE_URL` | Neon pooled connection string |
| `ORIGIN_SECRET` | The same value as in GitHub |

Only the `main` branch may deploy to a GitHub environment. Render reports its own deploys to GitHub under names like `main - <service>`; the pipeline does not use those.

## Roll back
Reverting the pull request is the normal way: it goes through every check and takes one pipeline run. If that is too slow:
- **Web app:** `npx wrangler rollback --env <environment>` in `apps/edge`, or use **Deployments** in the Cloudflare dashboard.
- **API:** use **Rollback** in the Render dashboard. The free plan keeps the two most recent deploys.

Roll back the web app before the API, because the API supports the previous web version but not the other way round. The database is not rolled back.

## Change a secret
Update `ORIGIN_SECRET` in GitHub and Render together, then re-run the latest deploy. The site cannot reach the API in between.
