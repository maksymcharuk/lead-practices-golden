# ADR-0004: Signal-based services for state

- Status: Accepted
- Date: 2026-12-07
- Deciders: Maksym Charuk

## Context
State includes visits from the API, live updates, an offline outbox and URL filters. Three developers work on a few domains.

Criteria: little boilerplate, clear ownership of each piece of state, easy testing.

## Options considered
1. **Services with private signals, `computed` values and intent-named methods**: no dependency and easy to test. Structure depends on team discipline.
2. **NgRx SignalStore**: consistent structure and reusable store features, at the cost of a dependency and its concepts.
3. **NgRx Store**: strong tooling and event tracing, but heavy boilerplate for three people.

## Decision
We will use option 1, because the app is small enough that convention can replace a library. Each domain has one store service in `data-access`. Visits are stored by ID, so a live update changes one row. Filters live in the URL, not in a store.

## Consequences
- Positive: small bundle and little to learn.
- Negative: no time-travel debugging; reviews must keep stores consistent.
- Revisit when: 3 or more stores repeat the same plumbing (consider SignalStore), or event flows across domains become hard to trace.
