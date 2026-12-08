# ADR-0005: Offline outbox and Server-Sent Events

- Status: Accepted
- Date: 2026-12-07
- Deciders: Maksym Charuk

## Context
Technicians must read their visits and update status without a connection. Dispatchers must see changes within seconds. Updates flow mostly from server to client. iOS Safari is supported, and it has no Background Sync API and may evict a site's stored data after 7 days without use.

Criteria: no silently lost or overwritten changes, works on iOS Safari, simple infrastructure.

## Options considered
1. **SSE for updates, REST for writes, IndexedDB outbox**: plain HTTP, reconnect built into the browser, every step visible and testable. We write the sync logic ourselves.
2. **WebSocket for both directions**: lower latency for frequent client messages, which we do not have. Needs its own reconnect and heartbeat handling.
3. **A sync engine or CRDT library**: solves merging in general, but is a major dependency and needs a compatible backend.
4. **Polling, online only**: simplest, but does not meet the offline requirement.

## Decision
We will use option 1.
- The Angular service worker caches the app shell. Visits and the outbox live in IndexedDB.
- Each offline change is stored with a client-generated ID, which the API uses to ignore duplicates, and the visit version it was based on.
- The outbox is sent in order on app start, on focus and on reconnect.
- If the version is out of date, the API returns 409 and the user chooses which value to keep. We never overwrite silently.
- Stream events carry sequence numbers. After a gap, the client resumes from the last one or refetches a snapshot.
- The UI always shows connection state, data age and the number of unsynced changes.

## Consequences
- Positive: behaves the same in all supported browsers.
- Negative: changes sync only while the app is open. Data evicted by the browser before syncing is lost, which is why the unsynced count must be visible.
- Follow-ups: handle reconnecting and the host's sleep as described in ADR-0003.
- Follow-ups: send SSE requests with `ngsw-bypass` so the service worker leaves them alone; prepare a service worker kill switch before the first offline release.
- Revisit when: users edit the same text together, or clients need to send several messages per second.
