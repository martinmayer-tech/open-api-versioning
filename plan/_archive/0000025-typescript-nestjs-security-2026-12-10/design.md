# Design - 0000025-typescript-nestjs-security

## Feature
- Problem: The NestJS prototype leaves security findings open, from install scripts to an unbounded id.
- Adoption mode: standard-iterative (signal: `src/typescript-nestjs-versions` exists)
- Feature ID: 0000025-typescript-nestjs-security
- Version: 0.16.0 (minor bump from 0.15.0)
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As an API client, I get bounded ids and no framework banner, so that the app exposes no extra surface
  - US-002: As a maintainer, I install with no package scripts on a pinned runner, so that CI stays reproducible
- Acceptance criteria confirmed: 6
- Constraints: the users contract stays unchanged. A non-integer id still gets the default 400.
- Integrations: none

## Architecture Layer
- Latency target: p95 under 50 ms per request on the local host, unchanged
- Availability target: not applicable, local prototype
- Scalability target: not applicable, local prototype
- Security: no auth (ADR-0004). The run applies the ADR-0029 baseline.
- Data privacy: no regulated data
- Observability: unchanged
- Cost boundary: not constrained

## Engineering Layer
- Stack: Node 22 or later, NestJS 12.6.3 on Express, TypeScript 7.0.2, Jest 30.5.2
- Components: `typescript-nestjs-versions`: drops `X-Powered-By`, adds `nosniff`, bounds the id, and installs with scripts off
- Data ownership: unchanged. `typescript-nestjs-versions` owns its in-memory seed.
- Deployment: unchanged
- `configureApp()` turns off `x-powered-by` and sets `X-Content-Type-Options: nosniff` on every response.
- A shared `ParseUserIdPipe` runs `ParseIntPipe`, then answers 400 for an id outside 1 to 2147483647.
- `.npmrc` sets `ignore-scripts=true`, so `npm ci` runs no package script in CI or on a developer host.
- The workflow runs on `ubuntu-26.04`, asserts Node 24, and adds a concurrency group that cancels off `main` only.

## Component Paths
- src/typescript-nestjs-versions/
- .github/workflows/typescript-nestjs-versions.yml
- docs/
- plan/
- product.yml

## Scope
- In: the 5 findings of backlog 0000018, tests, and docs
- Out: auth, rate limits, `helmet`, a Host header check, and any change to the users contract
- Deferred: none

## Assumptions
- The npm registry stays reachable from the build host and CI - impact if wrong: no install, no tests
- `ubuntu-26.04` keeps Node 24 as its system `node` - impact if wrong: the version check fails the build

## Risks
- A package needs its install script to work. Likelihood low, impact medium. Mitigation: the spike passed all tests with scripts off.
- Express answers with its own 404 before Nest sets `nosniff`. Likelihood medium, impact low. Mitigation: the header middleware runs first, and a test checks an unknown route.

## Dependencies
- Upstream: none
- Downstream: rows 17 to 21 follow the same baseline
- Approved dependencies: no new dependency

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - reduced-surface | ravintio-implement | TDD loop for the headers and the id pipe |
| REQ-002 - scriptless-pinned-build | ravintio-implement | `.npmrc` and CI, checked by a test that reads the files |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 10 Dec 2026 @ 08:55 PM UTC
