# Changelog (0000037-typescript-nestjs-improvement, 20 Dec 2026)

**Feature:** NestJS code improvement
**Version:** 0.26.0
**PR:** [#31](https://github.com/martinmayer-tech/open-api-versioning/pull/31). The north-star skill sets the link in its post-merge commit

## What changed

- The Express middleware answers 400 `HOST_NOT_ALLOWED` to any host but `localhost`, `127.0.0.1`, or `[::1]`.
  - It also refuses two `Host` headers, counted in `req.rawHeaders`, and any absolute-form target.
- Start-up stops with a `VersionFolderError` that names a broken entry under `src/versions`:
  - a bad name
  - a missing or unresolvable `version.module`
  - no `VersionModule` class
  - a wrong `RETIREMENT`
  - a symbolic link
- `src/listen-address.ts` checks `PORT`. A bad value stops start-up with exit code 1.
- `engines.node` names Node 24, and the workflow triggers on `main` only.
- `tsc` adds three stricter flags. The controllers carry their version in their names, and the id pipe drops a dead check.
- An `overrides` entry clears all 18 dev-only advisories.

## Why

The code review sweep filed ten findings for NestJS, one of them medium. ADR-0038 requires each to end fixed or accepted. ADR-0040 set the loud-failure rule for version loading, and this row applies it to NestJS.

## Deviations

- The loud loader adds wiring lines, so NestJS moves from second to a three-way tie for second on 14. Row 31 counts the new guard.
- The decisions index word limit rises to 400, because the index grows with each ADR.
- The P3 security review found four low or informational gaps, and a P3 rework fixed them.

## Validation results

- All eight suites pass at P2. A clean clone of HEAD passes NestJS with 164 tests at 100% lines and branches.
- 10 of 10 acceptance criteria verified on a built app or by a run.
- Security review: 4 fixed, 4 informational accepted. None open above low. `npm audit` reports 0.

## Skipped phases

None.
