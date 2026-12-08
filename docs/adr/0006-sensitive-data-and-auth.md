# ADR-0006: Cookie sessions and minimal personal data on the device

- Status: Accepted
- Date: 2026-12-07
- Deciders: Maksym Charuk

## Context
Visits include customer names, addresses and phone numbers. Offline use means some of this must be stored in the browser, where any successful XSS attack or person with the unlocked device could read it. The demo has its own API and database but no identity provider, and anyone with the link can open it.

Criteria: least exposure of personal data and credentials, offline still works, the pattern carries over to a real backend.

## Options considered
1. **Session in an `HttpOnly; Secure; SameSite` cookie, set by a backend-for-frontend (BFF)**: scripts cannot read credentials. Needs a server component.
2. **OIDC tokens in memory with rotating refresh tokens**: no BFF, but tokens are exposed to scripts while the app runs and reloads are awkward, especially offline.
3. **Tokens in `localStorage`**: simple, but any XSS can steal them.

For offline data we also considered encrypting IndexedDB in the app. The key would have to be available to the same scripts, so it adds little against XSS. We rely on device encryption and on storing less.

## Decision
We will use option 1. Our API is the BFF: it stores sessions in PostgreSQL, sets the cookie and checks permissions on every request.

The demo has no passwords. Visitors sign in as a sample dispatcher or technician, which is safe only because all data is synthetic. A deployment with real users would replace this step with OIDC Authorization Code with PKCE, run by the API.

For data on the device:
- Store only the signed-in technician's visits for today and tomorrow.
- Delete stored visits 48 hours after the last successful sync, checked whenever the app starts. Unsynced changes are kept until they sync or the user discards them.
- Logout warns about unsynced changes, then clears IndexedDB and tells other tabs to do the same. Signing in as a different user also clears it.

The repo and all environments use synthetic data only.

## Consequences
- Positive: no credentials readable by scripts, and limited data on a lost device.
- Negative: technicians cannot see visits further ahead while offline. Expiry runs only when the app is opened.
- Negative: anyone can change the demo data.
- Follow-ups: rate limits, and a regular reset of the demo data; CSRF protection for writes; an enforced CSP on the first deploy; filtering of personal data before errors are reported; a security review in milestone 3.
- Revisit when: real customer data is considered (legal review needed first), or health or payment data is added.
