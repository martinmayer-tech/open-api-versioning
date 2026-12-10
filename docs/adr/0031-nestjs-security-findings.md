---
title: "ADR 0031: NestJS security findings fixed by header changes, an id pipe, and a scriptless install"
summary: "The NestJS prototype drops X-Powered-By, sends nosniff, bounds the id, turns off package scripts, and pins its runner. The 404 path echo stays accepted."
status: "proposed"
component: "typescript-nestjs-versions"
version: "0.16.0"
---
# ADR-0031 - NestJS security findings fixed by header changes, an id pipe, and a scriptless install

**Skill:** [plan](../../ravintio-north-star/skills/ravintio-plan/SKILL.md)
**Feature:** 0000025-typescript-nestjs-security
**Component:** typescript-nestjs-versions
**Decided by:** agent
**Date:** 2026-12-10T20:56:45Z

## Context

Backlog 0000018 lists 5 open findings from the 0000002 security review. ADR-0029 sets the shared baseline. The agent checked each finding again on `main` during discovery.

## Decision

| Finding | Outcome | How |
|---------|---------|-----|
| S-002 | fixed before this row | The workflow already runs `npm audit --omit=dev --audit-level=high`. A test now keeps the step in place. |
| S-004 | fixed | `engines` already exists. The job runs on `ubuntu-26.04`. A step fails the job unless Node reports major 24. A newer push cancels a superseded run, except on `main`. |
| S-005 | fixed | `.npmrc` sets `ignore-scripts=true`. The tests pass without the `@swc/core` and `@parcel/watcher` scripts. |
| S-006 | fixed, path echo accepted | `configureApp()` turns off `x-powered-by` and sets `nosniff` on every response. Under `/api`, the Nest JSON 404 body still echoes the path. Outside `/api`, Express sends an HTML 404 that escapes the path, with `Content-Security-Policy: default-src 'none'`. |
| S-007 | fixed | `ParseUserIdPipe` runs `ParseIntPipe`, then answers 400 for an id outside 1 to 2147483647. |

- The runner stays on the system Node. The pinned image and the version check give a fixed major version without `actions/setup-node`.
- The checkout comment names `v4.4.0`, the release behind the pinned SHA.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| `helmet` | A full set of headers | A new runtime dependency | Two headers close the findings |
| `actions/setup-node` pinned by SHA | Exact patch version | One more third-party action | The pinned image fixes the major |
| `npm ci --ignore-scripts` in CI only | Leaves local installs alone | A developer host still runs the scripts | `.npmrc` covers both |
| 404 for an out-of-range id | Matches a missing user | Treats bad input as a lookup | The 400 matches `ParseIntPipe` for other bad ids |

## Consequences

**Positive:**
- No finding of 0000002 stays open.
- A package script can no longer run during an install.

**Negative:**
- A future package that needs its install script fails at run time, not at install.

**Risks:**
- The image may change its system Node. If it does, the version step fails the job before the tests run.

## Related ADRs

- ADR-0004 - related-to
- ADR-0029 - implements
- ADR-0030 - related-to
