# Design - 0000007-rust-axum-versions

## Feature
- Problem: A developer needs a working Rust axum example that serves two major API versions side by side, with no coupling between versions.
- Adoption mode: standard-iterative (signal: `src/` beside archive 0000006)
- Feature ID: 0000007-rust-axum-versions
- Version: 0.7.0 (minor bump from 0.6.0)
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As an API client, I fetch a user by id from `/api/v1/users/{id}`, so that I get the v1 shape with one `name` field
  - US-002: As an API client, I fetch a user by id from `/api/v2/users/{id}`, so that I get the v2 shape with `givenName` and `familyName`
  - US-003: As a developer, I add a file `src/versions/vN.rs` with an `ApiVersion` type, so that the app serves `/api/vN/` with no other edit
- Acceptance criteria confirmed: 5
- Constraints: no version module references another. Each version has its own file.
- Integrations: none

## Architecture Layer
- Latency target: p95 under 50 ms per request on the local host
- Availability target: not applicable, local prototype
- Scalability target: not applicable, local prototype
- Security: no auth (ADR-0004). Synthetic data, public classification.
- Data privacy: no regulated data
- Observability: standard defaults (one startup line on standard error)
- Cost boundary: not constrained

## Engineering Layer
- Stack: none / Rust 1.100 with axum 0.8 and tokio / none / none / none / none / local process / GitHub Actions / Build target: local
- Components: `rust-axum-versions`: serves the users contract in v1 and v2 from one axum app
- Data ownership: `rust-axum-versions` owns its in-memory user seed
- Deployment: one local process (`cargo run`), bound to `127.0.0.1:8080`
- API versioning: `build.rs` lists each `src/versions/vN.rs` file. It generates the module declarations and a `versions::all()` list of version number and router. Each file holds a `Version` type that implements the `ApiVersion` trait. `app()` nests each router under `/api/vN`. Each version file holds its own handler and response struct. One `AppState` value holds an `Arc<dyn UserService>`, and axum passes it to each handler as state. A test passes a fake service.
- Unknown version: the router fallback returns 404 with an empty body.

## Component Paths
- src/rust-axum-versions/
- docs/
- plan/
- .github/workflows/
- product.yml

## Scope
- In: v1 and v2 users endpoints, file-convention versioning through a build script, one service shared as router state, CI job
- Out: auth, rate limiting, writes, persistence, pagination, header or media-type versioning, OpenAPI UI
- Deferred: `Deprecation` and `Sunset` headers (backlog 0000008). They block nothing.

## Assumptions
- crates.io stays reachable from the build host and CI - impact if wrong: no build, no tests

## Risks
- The build script generates code from file names, so it skips a badly named file with no message. Likelihood medium, impact low. Mitigation: a test checks the discovery rule against fixture names.
- A version file that lacks a `Version` type fails the build with a compiler error, not a clear message. Likelihood medium, impact low. Mitigation: the component docs state the convention.

## Dependencies
- Upstream: none
- Downstream: none
- Approved dependencies: axum, tokio, serde, serde_json (runtime). tower, http-body-util (test). cargo-llvm-cov for coverage. A vulnerability scan runs in CI.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - v1-users-endpoint | ravintio-implement | TDD loop for one controller and its response shape |
| REQ-002 - v2-users-endpoint | ravintio-implement | TDD loop for one controller and its response shape |
| REQ-003 - version-file-discovery | ravintio-implement | TDD loop for the build script, the shared state, and the error bodies |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 10 Dec 2026 @ 02:21 PM UTC
