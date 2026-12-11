# Design - 0000030-rust-axum-security

## Feature
- Problem: The axum prototype leaves 9 security findings open, from an open bind address to a server with no timeouts.
- Adoption mode: standard-iterative (signal: `src/rust-axum-versions` exists)
- Feature ID: 0000030-rust-axum-security
- Version: 0.21.0 (minor bump from 0.20.0)
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As an API client, I get `nosniff` and a short error echo, so that the app exposes no extra surface
  - US-002: As a developer, I run the app on loopback, safe from foreign hosts and slow clients, so that I avoid exposure
  - US-003: As a maintainer, I get a strict version discovery and a pinned weekly CI run, so that the build and the scan stay trustworthy
- Acceptance criteria confirmed: 9
- Constraints: the users contract stays unchanged. The `INVALID_ID` message keeps the rejected id up to 64 bytes.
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
- Stack: Rust 1.100, axum 0.8, hyper 1, and hyper-util
- Components: `rust-axum-versions`: adds `nosniff`, caps the echo, filters `Host`, checks `ADDR`, bounds connections, hardens discovery, and pins CI
- Data ownership: unchanged. `rust-axum-versions` owns its in-memory seed.
- Deployment: unchanged
- `app()` sets `X-Content-Type-Options: nosniff` on every response.
- `serve()` adds a host layer. It answers 400 unless the one `Host` header, and any absolute-form authority, is `localhost`, `127.0.0.1`, or `[::1]` with any port.
- `serve()` runs each connection through hyper's HTTP/1 builder with a 10-second header read timeout. A semaphore caps open connections at 256.
- `check_addr` parses `ADDR` as a socket address. It maps `localhost:N` to `127.0.0.1:N` and refuses anything not loopback. `main` exits with status 2 on a refusal.
- The `INVALID_ID` message quotes at most the first 64 UTF-8 bytes of the raw id, cut on a character boundary, then `...`.
- `discover` accepts regular files only and fails the build on a symlink or folder named `vN.rs`. It returns the misnamed names, and `build.rs` prints a `cargo::warning` for each.
- Both jobs run on `ubuntu-26.04`. The workflow runs weekly, cancels off `main` only, and saves the cache on `main` only.

## Component Paths
- src/rust-axum-versions/
- .github/workflows/rust-axum-versions.yml
- docs/
- plan/
- product.yml

## Scope
- In: the 9 findings of backlog 0000023, tests, and docs
- Out: auth, rate limits, TLS, request logging, and any change to the users contract
- Deferred: none

## Assumptions
- crates.io stays reachable from CI - impact if wrong: no build
- hyper's header read timeout also covers a connection that sends nothing - impact if wrong: an idle connection stays open until the cap

## Risks
- Serving through hyper directly drops an axum serve feature the app relies on. Likelihood low, impact medium. Mitigation: the live server tests run through `serve()`.
- The connection cap blocks the test suite's parallel clients. Likelihood low, impact low. Mitigation: 256 permits exceed any test's load.

## Dependencies
- Upstream: none
- Downstream: none. This is the last row of the security backlog.
- Approved dependencies: `hyper` and `hyper-util` as direct dependencies. Both already sit in `Cargo.lock` under axum.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - reduced-surface | ravintio-implement | TDD loop for `nosniff` and the echo cap |
| REQ-002 - local-and-bounded | ravintio-implement | TDD loop for the address check, the host layer, and the connection limits |
| REQ-003 - safe-build-and-ci | ravintio-implement | Tests for discovery and the workflow |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 11 Dec 2026 @ 03:46 AM UTC
