# Changelog (0000011-typescript-nestjs-sunset, 10 Dec 2026)

**Feature:** NestJS sunset headers
**Version:** 0.9.0
**PR:** [#11](https://github.com/martinmayer-tech/open-api-versioning/pull/11). The north-star skill sets the link in its post-merge commit

## What changed

- Every response under `/api/v1/` in the NestJS prototype carries `Deprecation: @1796083200` and `Sunset: Wed, 30 Jun 2027 23:59:59 GMT`, errors included.
- `src/versions/retirement.ts` holds a `Retirement` class with a deprecation time and a sunset time. It formats both headers.
- A version module file may export `RETIREMENT`. `loadRetirements()` reads it, and one Express middleware in `configureApp` adds the headers to that version's responses.
- The OpenAPI spec marks v1 as deprecated and documents both headers on the 200, 404, and 400 responses. The component version is 0.3.0.
- ADR-0023 records the NestJS approach. The decisions index now uses short titles to stay under its word limit.

## Why

Backlog 0000008 asks each prototype to signal a retiring version. ADR-0021 splits the work into one row per prototype.

## Deviations

- The decisions index titles became shorter, because the new row took the page over its 250-word limit.

## Validation results

- 238 tests pass across seven components in a clean clone. NestJS line coverage of `src/` is 100%.
- Live HTTP checks verified 6 of 6 acceptance criteria, including a temporary `v3` module with its own dates.
- Security review: no finding above low.

## Skipped phases

None.
