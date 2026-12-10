# Design - 0000011-typescript-nestjs-sunset

## Feature
- Problem: A client of the NestJS prototype gets no signal that v1 retires on a known date.
- Adoption mode: standard-iterative (signal: `src/typescript-nestjs-versions` exists)
- Feature ID: 0000011-typescript-nestjs-sunset
- Version: 0.9.0 (minor bump from 0.8.0)
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As an API client, I call any v1 route, so that I get `Deprecation` and `Sunset` headers with the retirement dates
  - US-002: As a developer, I declare `RETIREMENT` in a version's own files, so that its responses carry the headers with no other edit
- Acceptance criteria confirmed: 4
- Constraints: no application file outside `src/versions/v1/` names version 1. v2 responses stay unchanged.
- Integrations: none

## Architecture Layer
- Latency target: p95 under 50 ms per request on the local host, unchanged
- Availability target: not applicable, local prototype
- Scalability target: not applicable, local prototype
- Security: no auth (ADR-0004). The headers hold fixed dates and no request data.
- Data privacy: no regulated data
- Observability: unchanged
- Cost boundary: not constrained

## Engineering Layer
- Stack: TypeScript 7 on Node 22, NestJS 12.6 with Express, Jest 30 with supertest (unchanged)
- Components: `typescript-nestjs-versions`: adds retirement headers to the versions that declare them
- Data ownership: unchanged. `typescript-nestjs-versions` owns its in-memory seed.
- Deployment: unchanged
- `src/versions/retirement.ts` holds a `Retirement` class with both dates and a `headers()` method.
- `src/versions/v1/version.module.ts` exports `RETIREMENT`. The loader reads it the way it reads `VersionModule`.
- `configureApp` registers one Express middleware before the routes. It adds the headers to each request whose path starts with `/api/vN/`, so the filter and pipe errors keep them.
- Header values follow ADR-0021: `Deprecation: @1796083200` and `Sunset: Wed, 30 Jun 2027 23:59:59 GMT`.

## Component Paths
- src/typescript-nestjs-versions/
- docs/
- plan/
- product.yml

## Scope
- In: the `Retirement` type, v1's `RETIREMENT`, the header step, tests, and docs
- Out: a `Link` header, a retirement notice page, removal of v1, and headers on v2
- Deferred: none

## Assumptions
- The npm registry stays reachable from the build host and CI - impact if wrong: no install, no tests

## Risks
- A clock-dependent test could break after the sunset date. Likelihood medium, impact low. Mitigation: tests pin the literal header values, not the current time.
- A loose path prefix match could give `/api/v10/` the v1 headers. Likelihood low, impact low. Mitigation: the prefix ends with a slash, and a test checks it.

## Dependencies
- Upstream: none
- Downstream: the later sunset rows reuse the header contract
- Approved dependencies: no new dependency

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - v1-retirement-headers | ravintio-implement | TDD loop for the headers on every v1 response |
| REQ-002 - retirement-by-convention | ravintio-implement | TDD loop for the `Retirement` type and its discovery |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 10 Dec 2026 @ 07:07 PM UTC
