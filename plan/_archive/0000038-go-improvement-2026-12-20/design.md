# Design - 0000038-go-improvement

## Feature
- Problem: the Go prototype lacks a Host allowlist, accepts non-canonical ids, leaves server timeouts open, and drops a mistyped retirement.
- Adoption mode: standard-iterative (signal: 26 archived runs beside eight components)
- Feature ID: 0000038-go-improvement
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-001: As a maintainer, I see a foreign `Host` get a JSON 400, so that no rebinding page reads the API.
  - US-002: As a maintainer, I see one canonical id form and bounded connections, so that ids stay unambiguous.
  - US-003: As a maintainer, I see start-up fail on a retirement for an unknown version or a `v01` name.
  - US-004: As a maintainer, I rely on a test that proves each version imports no other, and on `main`-only CI.
- Acceptance criteria confirmed: 10
- Constraints: the users contract keeps its shape. The host 400 and the id range join it. ADR-0004, ADR-0029, ADR-0032, ADR-0038, and ADR-0041 apply.
- Integrations: none

## Architecture Layer
- Latency target: p95 under 50 ms in the system test, as today
- Availability target: not applicable (local prototype)
- Scalability target: not applicable
- Security: no auth (ADR-0004). Host allowlist of `localhost`, `127.0.0.1`, and `[::1]` on `r.Host`. Server read, write, and idle timeouts. No CORS header. Data classification: public seed data.
- Data privacy: no regulated data
- Observability: standard defaults
- Cost boundary: not constrained
- Measurable target: statement coverage of `internal/` at 100%, with `gofmt`, `go vet`, and govulncheck clean.

## Engineering Layer
- Stack: Go 1.27, `net/http`, `go test` with the race detector, no third-party module.
- Components: go-versions, which serves the users API in v1 and v2.
- Data ownership: go-versions owns its in-memory seed users.
- Deployment: local binary on loopback.
- API versioning: URI versioning, unchanged.
- Dependency order: the HTTP unit and the registry unit run in parallel, then the CI and command unit, then docs.

## Component Paths
- src/go-versions/
- .github/workflows/go-versions.yml
- docs/
- plan/
- product.yml

## Scope
- In: the 9 findings of entry 0000046, and a test that proves the versions stay apart.
- Out: other components, and `evidence.json`, which row 31 refreshes.
- Deferred: nothing deferred.

## Assumptions
- `go list -deps` runs offline in CI and in tests for a module with no dependency - impact if wrong: the isolation test needs a `go/parser` walk instead.

## Risks
- The id rule changes the 400 text for `+1` and `001` (likelihood high, impact low): the contract docs and spec change with it.
- A server timeout cuts a slow test (likelihood low, impact low): the timeouts sit far above the p95 target.

## Dependencies
- Upstream: row 25 merged.
- Downstream: row 31 refreshes the Go guard evidence.
- Approved dependencies: none added.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-001 - host-allowlist | ravintio-implement | Handler wrapper with tests |
| REQ-002 - strict-ids-and-server-limits | ravintio-implement | Parser and server builder with tests |
| REQ-003 - safe-registration | ravintio-implement | Registry and wiring checks with tests |
| REQ-004 - isolation-and-hygiene | ravintio-implement | Isolation test, CI, and command tests |

## Repo Instructions
None

## Version
- 0.27.0 (minor bump from 0.26.0)

## Confirmation

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 20 Dec 2026 @ 08:28 PM UTC
