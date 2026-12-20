# Design - 0000042-rust-axum-improvement

## Feature
- Problem: the host 400 has no JSON body, a misnamed version file only warns, and the connection cap has no test.
- Adoption mode: standard-iterative (signal: 29 archived runs beside eight components)
- Feature ID: 0000042-rust-axum-improvement
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As a maintainer, I see a foreign `Host` get a JSON 400 with a port from 1 to 65535.
  - US-002: As a maintainer, I see a misnamed version file stop the build and a test catch any version that names another.
  - US-003: As a maintainer, I rely on tests for the connection cap, the bind failure, and the default timeout.
  - US-004: As a maintainer, I read current docs, a test-only `serde_json`, and `main`-only CI.
- Acceptance criteria confirmed: 9
- Constraints: the users contract keeps its shape. The JSON host 400 joins it. ADR-0004, ADR-0018, ADR-0036, ADR-0038, and ADR-0040 apply.
- Integrations: none

## Architecture Layer
- Latency target: unchanged from the current live server tests
- Availability target: not applicable (local prototype)
- Scalability target: at most 256 open connections, unchanged
- Security: no auth (ADR-0004). Host allowlist of `localhost`, `127.0.0.1`, and `[::1]` with a port from 1 to 65535, a JSON 400, and `nosniff`. No CORS header. Data classification: public seed data.
- Data privacy: no regulated data
- Observability: standard defaults
- Cost boundary: not constrained
- Measurable target: llvm-cov line coverage of 96% or more, with clippy, fmt, and the OSV scan clean. The 10 missed lines are loop ends, the accepted accept-error branch, and the binary serve path, which a killed child does not record.

## Engineering Layer
- Stack: Rust 1.100, axum 0.8, hyper 1, tokio, cargo-llvm-cov, no dependency added.
- Components: rust-axum-versions, which serves the users API in v1 and v2.
- Data ownership: rust-axum-versions owns its in-memory seed users.
- Deployment: local process on loopback.
- API versioning: URI versioning, unchanged.
- Dependency order: the code units run in parallel, each with cargo in a private copy. The docs unit follows.

## Component Paths
- src/rust-axum-versions/
- .github/workflows/rust-axum-versions.yml
- docs/
- plan/
- product.yml

## Scope
- In: the 8 findings of entry 0000050, the JSON host 400, a build failure on a misnamed file, and a stronger isolation test.
- Out: other components, and `evidence.json`, which row 31 refreshes.
- Deferred: nothing deferred.

## Assumptions
- A test can fill a cap of two connections and see the third wait - impact if wrong: the test bounds the wait instead.

## Risks
- A misnamed-file failure blocks a helper in `src/versions` (likelihood low, impact low): the check flags only v and a digit.
- The JSON host 400 changes the body a client sees (likelihood low, impact low): the contract sets only the status today.

## Dependencies
- Upstream: row 29 merged.
- Downstream: row 31 refreshes the axum guard evidence.
- Approved dependencies: none added. `serde_json` moves to dev-dependencies.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - host-rule | ravintio-implement | Host layer change with tests |
| REQ-002 - guards | ravintio-implement | Build script and isolation test |
| REQ-003 - server-tests | ravintio-implement | Connection cap and binary tests |
| REQ-004 - hygiene | ravintio-implement | Dependencies, CI, and docs |

## Repo Instructions
None

## Version
- 0.30.0 (minor bump from 0.29.0)

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 09:46 PM UTC
