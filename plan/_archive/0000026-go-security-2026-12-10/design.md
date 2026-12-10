# Design - 0000026-go-security

## Feature
- Problem: The Go prototype leaves 7 security findings open, from an unchecked bind address to a floating toolchain.
- Adoption mode: standard-iterative (signal: `src/go-versions` exists)
- Feature ID: 0000026-go-security
- Version: 0.17.0 (minor bump from 0.16.0)
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As an API client, I get `nosniff` on every response and a short error echo, so that the app exposes no extra surface
  - US-002: As a developer, I start the server bound to loopback only, so that I can't expose it by mistake
  - US-003: As a maintainer, I build on a pinned runner and Go release, so that CI stays reproducible
- Acceptance criteria confirmed: 7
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
- Stack: Go 1.27.0, standard library only
- Components: `go-versions`: adds `nosniff`, caps the echo, checks the bind address, and pins CI
- Data ownership: unchanged. `go-versions` owns its in-memory seed.
- Deployment: unchanged
- `app.NewWith` wraps the whole mux, so every response sets `X-Content-Type-Options: nosniff`, the mux 404 included.
- The `INVALID_ID` message quotes at most the first 64 bytes of the raw id, then `...`.
- `app.ListenAddr(addr)` returns `127.0.0.1:8080` for an empty value. It refuses a host that is empty or not loopback.
- `cmd/server` prints the error and exits with status 2 before it listens.
- The workflow runs on `ubuntu-26.04` with `go-version: 1.27.0`, checks `go version`, and cancels off `main` only.

## Component Paths
- src/go-versions/
- .github/workflows/go-versions.yml
- docs/
- plan/
- product.yml

## Scope
- In: the 7 findings of backlog 0000019, tests, and docs
- Out: auth, rate limits, a Host header check, an opt-in for a LAN bind, and any change to the users contract
- Deferred: none

## Assumptions
- The Go module proxy stays reachable from CI - impact if wrong: no `govulncheck` run
- `setup-go` serves Go 1.27.0 - impact if wrong: the job fails at set-up

## Risks
- A test of the binary needs `go build` at test time. Likelihood low, impact low. Mitigation: the test builds into a temp folder with the same toolchain.
- The echo cap splits a multi-byte character. Likelihood medium, impact low. Mitigation: `%q` escapes invalid bytes, so the JSON stays valid.

## Dependencies
- Upstream: none
- Downstream: rows 18 to 21 follow the same baseline
- Approved dependencies: no new dependency

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - reduced-surface | ravintio-implement | TDD loop for `nosniff` and the echo cap |
| REQ-002 - loopback-bind | ravintio-implement | TDD loop for `ListenAddr` and the binary exit |
| REQ-003 - pinned-ci | ravintio-implement | Workflow checked by a test that reads the file |

## Repo Instructions: None

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 10 Dec 2026 @ 09:07 PM UTC
