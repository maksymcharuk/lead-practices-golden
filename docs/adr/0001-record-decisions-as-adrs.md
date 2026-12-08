# ADR-0001: Record architecture decisions as ADRs

- Status: Accepted
- Date: 2026-12-07
- Deciders: Maksym Charuk

## Context
The product is long-lived, three people work on it, and its purpose is to show why things are done as well as how. Reasons must survive team changes and be reviewable next to the code.

## Options considered
1. **One ADR per file in `docs/adr/`**: reviewed in PRs, easy to link and supersede. Costs a few minutes per decision.
2. **A single `docs/decisions.md`**: lighter, but harder to supersede and review as the list grows.
3. **Do nothing**: no effort now; reasons are lost in chat and PR threads.

## Decision
We will keep numbered ADRs in `docs/adr/`. The team is consulted in the PR, then the lead decides. An accepted ADR is superseded by a new one, not rewritten.

## Consequences
- Positive: new team members and readers can follow the reasoning.
- Negative: small overhead for each significant decision.
- Follow-ups: settle the ADRs marked Proposed during milestone 1.
- Revisit when: more than one team contributes, which may need an RFC step.
