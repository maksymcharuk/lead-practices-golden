## What and why
<!-- Link the issue. Which lead-practices skill does this demonstrate, if any? -->

## How it was tested
<!-- Tests added, manual steps, screenshots for UI changes -->

## Risk and rollback
<!-- What could break? Feature flag (owner, removal date) or redeploy the previous build? -->

## Checklist
- [ ] Tests cover the change, including offline and reconnect if it syncs data
- [ ] Checked with the keyboard and a screen reader (UI changes)
- [ ] Migrations work with the previous release (database changes)
- [ ] English and Ukrainian strings added
- [ ] No real personal data, and none in logs, URLs or error reports
- [ ] ADR, docs or `docs/practice-map.md` updated if needed
- [ ] Lead is author or approver if this touches auth, storage, the service worker, CSP or CI
