# Design - 0000010-python-fastapi-sunset

## Feature
- Problem: A client of the FastAPI prototype gets no signal that v1 retires on a known date.
- Adoption mode: standard-iterative (signal: `src/python-fastapi-versions` exists)
- Feature ID: 0000010-python-fastapi-sunset
- Version: 0.8.0 (minor bump from 0.7.0)
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As an API client, I call any v1 route, so that I get `Deprecation` and `Sunset` headers with the retirement dates
  - US-002: As a developer, I add a `RETIREMENT` value to a version package, so that its responses carry the headers with no other edit
- Acceptance criteria confirmed: 4
- Constraints: no file outside `app/api/v1/` names version 1. v2 responses stay unchanged.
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
- Stack: none / Python 3.13 with FastAPI 0.166 / none / none / none / none / local process / GitHub Actions / Build target: local
- Components: `python-fastapi-versions`: adds retirement headers to the versions that declare them
- Data ownership: unchanged. `python-fastapi-versions` owns its in-memory seed.
- Deployment: unchanged
- Retirement: `app.core.lifecycle.Retirement` holds a deprecation date and a sunset date and formats both headers. A version package may export `RETIREMENT`.
- `create_app()` reads `RETIREMENT` from each version package it finds. One HTTP middleware adds the headers to every response under `/api/vN/` for a version that declares it.
- Header values follow ADR-0021: `Deprecation: @1796083200` and `Sunset: Wed, 30 Jun 2027 23:59:59 GMT`.

## Component Paths
- src/python-fastapi-versions/
- docs/
- plan/
- product.yml

## Scope
- In: the `Retirement` type, v1's `RETIREMENT`, the middleware, tests, and docs
- Out: a `Link` header, a retirement notice page, removal of v1, and headers on v2
- Deferred: none

## Assumptions
- PyPI stays reachable from the build host and CI - impact if wrong: no install, no tests

## Risks
- A clock-dependent test could break after the sunset date. Likelihood medium, impact low. Mitigation: tests pin the literal header values, not the current time.
- The middleware matches a path prefix, so `/api/v1x` could pick up v1 headers. Likelihood low, impact low. Mitigation: the prefix ends with a slash, and a test checks it.

## Dependencies
- Upstream: none
- Downstream: rows 9 to 14 reuse the header contract
- Approved dependencies: no new dependency. `email.utils` from the standard library formats the HTTP-date.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - v1-retirement-headers | ravintio-implement | TDD loop for the headers on every v1 response |
| REQ-002 - retirement-by-convention | ravintio-implement | TDD loop for the `Retirement` type and its discovery |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 10 Dec 2026 @ 06:56 PM UTC
