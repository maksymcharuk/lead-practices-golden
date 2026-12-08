# ADR-0003: Free hosting on Render and Neon

- Status: Proposed (awaits the milestone 1 hosting spike)
- Date: 2026-12-07
- Deciders: Maksym Charuk

## Context
The demo needs a web app, a Node API that holds SSE streams open, and a PostgreSQL database that keeps its data. Nothing may cost money; sleeping when idle is acceptable. The app sits behind sign-in, so it needs no server rendering or SEO.

Criteria: free with no expiry, runs a normal Node process, same origin for app and API, few moving parts. Limits below were read from the providers' pages on 2026-12-07.

## Options considered
1. **Render web service + Neon Postgres**: an ordinary Node process. Render sleeps after 15 minutes without inbound traffic and takes about a minute to wake. Neon's free plan is permanent, with 1 GB of storage and 100 compute-hours per project per month. Two providers to manage.
2. **Render web service + Render Postgres**: one provider, but free databases expire 30 days after creation and are later deleted.
3. **Render web service + Supabase**: 500 MB database, but free projects pause after a week of inactivity.
4. **Cloudflare Workers + D1**: no idle sleep to design around and free static assets. The free plan allows 10 ms of CPU per request, D1 is SQLite, and live updates across Worker instances need extra Cloudflare-specific parts.

Koyeb, Fly.io, Railway and Northflank were not pursued: secondary sources disagree about their current free terms or card requirements.

## Decision
We propose option 1. One Render web service runs the API and also serves the built Angular files, so the app and `/api` share an origin with no CORS or proxy. Neon hosts the database.

## Consequences
- Positive: no cost, and standard Node and PostgreSQL that can move to another host.
- Negative: the first visit after a quiet period waits about a minute. Returning users get the app shell from the service worker meanwhile. There is no CDN of our own in front of the static files, and Render may restart a free service at any time.
- Negative: Render builds from the commit, so the deployed build is not the exact artefact CI tested.
- Follow-ups: the spike checks that SSE works through Render, how an open stream affects sleep, and whether sign-up needs a card.
- Follow-ups: SSE heartbeats must not query the database, or Neon never scales to zero and uses up its compute-hours.
- Follow-ups: serve hashed assets as immutable, and `index.html` and the service worker files with `no-cache`.
- Revisit when: free terms change, the wake-up delay hurts demos, or real users depend on the app.
