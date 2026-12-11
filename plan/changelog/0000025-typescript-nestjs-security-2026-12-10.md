# Changelog (0000025-typescript-nestjs-security, 10 Dec 2026)

**Feature:** NestJS security findings
**Version:** 0.16.0
**PR:** [#19](https://github.com/martinmayer-tech/open-api-versioning/pull/19). The north-star skill sets the link in its post-merge commit

## What changed

- `configureApp()` turns off `X-Powered-By` and sets `X-Content-Type-Options: nosniff` on every response.
- `ParseUserIdPipe` runs `ParseIntPipe`, then answers 400 for an id outside 1 to 2147483647. Both controllers use it.
- `.npmrc` sets `ignore-scripts=true`, so `npm ci` runs no package install script.
- The workflow runs on `ubuntu-26.04`, checks for Node 24, and cancels superseded runs off `main` only.
- ADR-0031 records the outcome of each finding. The component version is 0.4.0.

## Why

Backlog 0000018 held 5 open findings from the 0000002 security review. ADR-0029 sets one hardening baseline for every prototype. This row closes the NestJS entry.

## Deviations

- S-002 no longer held on `main`. A test now keeps the audit step in place.
- The P2 docs check counted `decisions-index.md` as pending. Its ADR-0031 row lands at ship.

## Validation results

- 387 tests pass across seven components in a clean clone. NestJS line coverage is 100%.
- Live checks verified 5 of 5 acceptance criteria against the built app.
- Security review: all 5 findings closed. ADR-0031 accepts the JSON path echo. No finding sits above low.

## Skipped phases

None.
