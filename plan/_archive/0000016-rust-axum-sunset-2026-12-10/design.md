# Design - 0000016-rust-axum-sunset

## Feature
- Problem: A client of the axum prototype gets no signal that v1 retires on a known date.
- Adoption mode: standard-iterative (signal: `src/rust-axum-versions` exists)
- Feature ID: 0000016-rust-axum-sunset
- Version: 0.14.0 (minor bump from 0.13.0)
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As an API client, I call any v1 route, so that I get `Deprecation` and `Sunset` headers with the retirement dates
  - US-002: As a developer, I declare `RETIREMENT` in a version's own files, so that its responses carry the headers with no other edit
- Acceptance criteria confirmed: 4
- Constraints: no application file outside `src/versions/` names version 1. v2 responses stay unchanged.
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
- Stack: Rust 1.100 with axum 0.8.9 and tokio 1.54, tested with `cargo test` (unchanged). `httpdate` 1.0.3 becomes a direct dependency
- Components: `rust-axum-versions`: adds retirement headers to the versions that declare them
- Data ownership: unchanged. `rust-axum-versions` owns its in-memory seed.
- Deployment: unchanged
- `src/retirement.rs` holds a `Retirement` type with both times as Unix seconds. Its `const fn new` refuses a sunset that does not follow the deprecation, so a bad declaration fails the build.
- `ApiVersion` gains `const RETIREMENT: Option<Retirement> = None`. `src/versions/v1.rs` sets it. `build.rs` writes `retirements()` beside `all()`, so the version file is the only edit.
- One `from_fn` middleware wraps the whole router. It adds the headers to each response whose path starts with `/api/vN/` for a retiring N, fallback and 405 responses included.
- Header values follow ADR-0021: `Deprecation: @1796083200` and `Sunset: Wed, 30 Jun 2027 23:59:59 GMT`.

## Component Paths
- src/rust-axum-versions/
- docs/
- plan/
- product.yml

## Scope
- In: the `Retirement` type, v1's `RETIREMENT`, the header step, tests, and docs
- Out: a `Link` header, a retirement notice page, removal of v1, and headers on v2
- Deferred: none

## Assumptions
- crates.io stays reachable from the build host and CI - impact if wrong: no install, no tests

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

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 10 Dec 2026 @ 08:12 PM UTC
