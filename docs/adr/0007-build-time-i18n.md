# ADR-0007: Angular built-in i18n for English and Ukrainian

- Status: Accepted
- Date: 2026-12-07
- Deciders: Maksym Charuk

## Context
The app ships in English and Ukrainian. Ukrainian has more plural forms than English, and dates and numbers differ by locale. People rarely switch language after their first visit.

Criteria: correct plurals, missing translations caught in CI, small bundle.

## Options considered
1. **Angular built-in i18n**: first-party, ICU plurals, can fail the build on missing translations, no runtime translation files. Produces one build per locale, and switching language reloads the page.
2. **A runtime library such as Transloco**: instant switching and one build, at the cost of a dependency, runtime loading and more offline caching work.
3. **English only for now**: faster start, but retrofitting translations is expensive.

## Decision
We will use option 1, served under `/en/` and `/uk/`, with missing translations treated as build errors.

## Consequences
- Positive: no translation runtime, and mistakes are caught before merge.
- Negative: two builds to deploy and cache. Switching language reloads the page and needs a connection unless that locale is already cached.
- Follow-ups: both locales share one origin, so IndexedDB data must not depend on the language. Test the service worker scope for each locale.
- Revisit when: there are more than 5 locales, or translations must change without a deploy.
