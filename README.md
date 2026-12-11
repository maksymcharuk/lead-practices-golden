# lead-practices-golden

A reference app that shows the `lead-practices` conventions in working code. The example product is a field-service visit board, in English and Ukrainian. All data is synthetic.

## Run it locally
You need Node 24 (`nvm use`) and Docker.

```sh
npm ci
npm run db:up        # PostgreSQL on port 55432
npm run db:migrate
npm run db:seed
npm start            # web app on http://localhost:4200, API on port 3000
```

The dev server shows English only. To see both languages, run `npm run build` and `npm start -w api`, then open http://localhost:3000.

The E2E tests need a production build and browsers: `npx playwright install`, `npm run build`, `npm run e2e`. If Playwright reports missing system libraries, run `sudo npx playwright install-deps` or use its Docker image:

```sh
docker run --rm --network host --ipc=host --user $(id -u):$(id -g) -e HOME=/tmp \
  -v "$PWD":/work -w /work mcr.microsoft.com/playwright:v1.65.2-noble npm run e2e
```

## Find your way around
- [CLAUDE.md](CLAUDE.md): conventions, commands, quality bar
- [docs/delivery-plan.md](docs/delivery-plan.md): milestones and risks
- [docs/adr/](docs/adr/): decisions and the reasons behind them
- [docs/deployment.md](docs/deployment.md): pipeline, configuration and rollback
- [docs/practice-map.md](docs/practice-map.md): which code demonstrates which practice
